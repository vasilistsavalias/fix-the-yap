import { PROVIDERS, buildPrompt, cleanModelText } from "../shared/core.js";

export class ProviderError extends Error {
  constructor(message, { status = 0, retryModel = false, retryProvider = true } = {}) {
    super(message); this.name = "ProviderError"; this.status = status; this.retryModel = retryModel; this.retryProvider = retryProvider;
  }
}

const COMPATIBLE = Object.freeze({
  openai: { endpoint: "https://api.openai.com/v1/chat/completions", models: "https://api.openai.com/v1/models" },
  groq: { endpoint: "https://api.groq.com/openai/v1/chat/completions", models: "https://api.groq.com/openai/v1/models" },
  openrouter: { endpoint: "https://openrouter.ai/api/v1/chat/completions", models: "https://openrouter.ai/api/v1/models" },
  xai: { endpoint: "https://api.x.ai/v1/chat/completions", models: "https://api.x.ai/v1/models" }
});

const NON_TEXT_MODEL = /(?:audio|computer-use|deep-research|decision|embedding|image|live|moderation|realtime|robotics|search|transcrib|tts|whisper)/i;

function discoveredModelId(providerId, model) {
  const rawId = String(model?.id || model?.name || "");
  const id = providerId === "gemini" ? rawId.replace(/^models\//, "") : rawId;
  if (!id || NON_TEXT_MODEL.test(id)) return "";
  if (providerId === "gemini") return model?.supportedGenerationMethods?.includes("generateContent") && /^gemini-/.test(id) ? id : "";
  if (providerId === "openai") return /^(?:chatgpt-|gpt-|o[1-9])/.test(id) ? id : "";
  if (providerId === "groq") return /(?:gemma|gpt-oss|llama|mixtral|qwen)/i.test(id) ? id : "";
  if (providerId === "xai") return /^grok-/i.test(id) ? id : "";
  if (providerId === "openrouter") {
    const outputs = model?.architecture?.output_modalities;
    return (!Array.isArray(outputs) || outputs.includes("text")) && id.includes("/") ? id : "";
  }
  return "";
}

export function parseProviderModels(providerId, payload) {
  const models = Array.isArray(payload?.models) ? payload.models : Array.isArray(payload?.data) ? payload.data : [];
  return [...new Set(models.map((model) => discoveredModelId(providerId, model)).filter(Boolean))].sort().slice(0, 40);
}

function errorMessage(providerId, status, payload = {}) {
  const label = PROVIDERS[providerId].label;
  const detail = payload?.error?.message || payload?.message;
  if (status === 401 || status === 403) return `That ${label} API key was not accepted.`;
  if (status === 404) return `${label} could not find that model.`;
  if (status === 408) return `${label} took too long to respond.`;
  if (status === 429) return `${label}'s current quota or rate limit was reached.`;
  if (status >= 500) return `${label} is temporarily unavailable.`;
  if (status === 400) return detail ? `${label} rejected the request: ${detail}` : `${label} rejected this request.`;
  return detail ? `${label} error: ${detail}` : `${label} could not process this selection.`;
}

function toProviderError(providerId, status, payload) {
  return new ProviderError(errorMessage(providerId, status, payload), { status, retryModel: status === 404 || status === 408 || status === 409 || status === 429 || status >= 500 });
}

async function requestJson(providerId, url, options, fetchImpl, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...options, signal: controller.signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw toProviderError(providerId, response.status, payload);
    return payload;
  } catch (error) {
    if (error?.name === "AbortError") throw new ProviderError(`${PROVIDERS[providerId].label} took too long to respond.`, { status: 408, retryModel: true });
    if (error instanceof TypeError) throw new ProviderError(`Could not reach ${PROVIDERS[providerId].label}. Check your connection.`);
    throw error;
  } finally { clearTimeout(timeout); }
}

async function generateGemini({ apiKey, model, prompt, fetchImpl, timeoutMs }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const payload = await requestJson("gemini", url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.1 } }) }, fetchImpl, timeoutMs);
  return cleanModelText(payload?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join(""), "Gemini");
}

async function generateCompatible({ providerId, apiKey, model, prompt, fetchImpl, timeoutMs }) {
  const payload = await requestJson(providerId, COMPATIBLE[providerId].endpoint, { method: "POST", headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], temperature: 0.1 }) }, fetchImpl, timeoutMs);
  return cleanModelText(payload?.choices?.[0]?.message?.content, PROVIDERS[providerId].label);
}

export async function generateWithProvider({ providerId, apiKey, model, text, settings, fetchImpl = fetch, timeoutMs = 30000 }) {
  if (!Object.hasOwn(PROVIDERS, providerId)) throw new ProviderError("Unknown provider.", { retryProvider: false });
  if (!apiKey?.trim()) throw new ProviderError(`Add your ${PROVIDERS[providerId].label} API key in the extension popup first.`, { status: 401 });
  const input = { providerId, apiKey: apiKey.trim(), model, prompt: buildPrompt(text, settings), fetchImpl, timeoutMs };
  return providerId === "gemini" ? generateGemini(input) : generateCompatible(input);
}

export async function testProviderKey({ providerId, apiKey, model, fetchImpl = fetch, timeoutMs = 15000 }) {
  if (!apiKey?.trim()) throw new ProviderError(`Add a ${PROVIDERS[providerId]?.label || "provider"} API key first.`, { status: 401 });
  if (providerId === "gemini") {
    await generateWithProvider({ providerId, apiKey, model, text: "This are a test.", settings: { mode: "fix" }, fetchImpl, timeoutMs });
  } else {
    await requestJson(providerId, COMPATIBLE[providerId].models, { method: "GET", headers: { "Authorization": `Bearer ${apiKey.trim()}` } }, fetchImpl, timeoutMs);
  }
  return true;
}

export async function discoverProviderModels({ providerId, apiKey, fetchImpl = fetch, timeoutMs = 15000 }) {
  if (!apiKey?.trim()) throw new ProviderError(`Add a ${PROVIDERS[providerId]?.label || "provider"} API key first.`, { status: 401 });
  const isGemini = providerId === "gemini";
  const url = isGemini ? "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000" : COMPATIBLE[providerId]?.models;
  if (!url) return [];
  const headers = isGemini ? { "x-goog-api-key": apiKey.trim() } : { Authorization: `Bearer ${apiKey.trim()}` };
  return parseProviderModels(providerId, await requestJson(providerId, url, { method: "GET", headers }, fetchImpl, timeoutMs));
}

export const PROVIDER_ENDPOINTS = Object.freeze({ gemini: "https://generativelanguage.googleapis.com/v1beta/models/", ...Object.fromEntries(Object.entries(COMPATIBLE).map(([id, value]) => [id, value.endpoint])) });

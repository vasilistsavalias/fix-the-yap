import { buildPrompt, extractGeminiText, friendlyProviderError } from "../shared/core.js";

export const GEMINI_ORIGIN = "https://generativelanguage.googleapis.com/*";
export const GEMINI_MODEL = "gemini-3.8-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export async function generateRevision({ apiKey, text, settings, fetchImpl = fetch, timeoutMs = 30000 }) {
  if (!apiKey?.trim()) throw new Error("Add your Gemini API key in the extension popup first.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey.trim() },
      body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(text, settings) }] }], generationConfig: { temperature: 0.1 } }),
      signal: controller.signal
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(friendlyProviderError(response.status, payload));
    return extractGeminiText(payload);
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("Gemini took too long to respond. Try again.");
    if (error instanceof TypeError) throw new Error("Could not reach Gemini. Check your connection and try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function testKey(apiKey, fetchImpl = fetch) {
  await generateRevision({ apiKey, text: "This are a test.", settings: { mode: "fix" }, fetchImpl, timeoutMs: 15000 });
  return true;
}

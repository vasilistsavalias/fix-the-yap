import assert from "node:assert/strict";
import test from "node:test";
import { PROVIDERS } from "../src/shared/core.js";
import { PROVIDER_ENDPOINTS, generateWithProvider, testProviderKey } from "../src/background/providers.js";

const jsonResponse = (status, payload) => new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });

test("all five providers use header auth and parse text", async () => {
  for (const providerId of Object.keys(PROVIDERS)) {
    let request;
    const result = await generateWithProvider({ providerId, apiKey: `test-${providerId}-key`, model: PROVIDERS[providerId].models[0], text: "This are bad.", settings: { mode: "fix" }, fetchImpl: async (url, options) => {
      request = { url, options };
      return providerId === "gemini" ? jsonResponse(200, { candidates: [{ content: { parts: [{ text: "This is good." }] } }] }) : jsonResponse(200, { choices: [{ message: { content: "This is good." } }] });
    } });
    assert.equal(result, "This is good.");
    assert.equal(request.url.startsWith(PROVIDER_ENDPOINTS[providerId]), true);
    assert.doesNotMatch(request.url, new RegExp(`test-${providerId}-key`));
    assert.equal(providerId === "gemini" ? request.options.headers["x-goog-api-key"] : request.options.headers.Authorization, providerId === "gemini" ? "test-gemini-key" : `Bearer test-${providerId}-key`);
    assert.match(request.options.body, /selected_text/);
  }
});

test("provider key tests use minimal provider-specific authentication", async () => {
  const requests = [];
  for (const providerId of Object.keys(PROVIDERS)) {
    await testProviderKey({ providerId, apiKey: `test-${providerId}-key`, model: PROVIDERS[providerId].models[0], fetchImpl: async (url, options) => {
      requests.push({ providerId, url, options });
      return providerId === "gemini" ? jsonResponse(200, { candidates: [{ content: { parts: [{ text: "OK" }] } }] }) : jsonResponse(200, { data: [] });
    } });
  }
  assert.equal(requests.length, 5);
  assert.equal(requests.every(({ url, providerId }) => !url.includes(`test-${providerId}-key`)), true);
});

test("normalizes auth, quota, network, timeout, and empty responses", async () => {
  const base = { providerId: "openai", apiKey: "x", model: "model", text: "hello", settings: {} };
  await assert.rejects(generateWithProvider({ ...base, fetchImpl: async () => jsonResponse(401, {}) }), /key was not accepted/i);
  await assert.rejects(generateWithProvider({ ...base, fetchImpl: async () => jsonResponse(429, {}) }), /quota or rate limit/i);
  await assert.rejects(generateWithProvider({ ...base, fetchImpl: async () => jsonResponse(200, { choices: [] }) }), /returned no text/i);
  await assert.rejects(generateWithProvider({ ...base, fetchImpl: async () => { throw new TypeError("offline"); } }), /Could not reach OpenAI/i);
  await assert.rejects(generateWithProvider({ ...base, timeoutMs: 5, fetchImpl: async (_url, options) => new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })))) }), /took too long/i);
});

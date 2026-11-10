import assert from "node:assert/strict";
import test from "node:test";
import { generateRevision } from "../src/background/gemini.js";

test("uses header auth and returns revision", async () => {
  let request;
  const result = await generateRevision({ apiKey: "secret-test-key", text: "This are bad.", settings: { mode: "fix" }, fetchImpl: async (url, options) => { request = { url, options }; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "This is good." }] } }] }) }; } });
  assert.equal(result, "This is good.");
  assert.equal(request.options.headers["x-goog-api-key"], "secret-test-key");
  assert.doesNotMatch(request.url, /secret-test-key/);
  assert.match(request.options.body, /selected_text/);
});

test("maps quota failure", async () => {
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "hello", settings: {}, fetchImpl: async () => ({ ok: false, status: 429, json: async () => ({}) }) }), /quota or rate limit/i);
});

test("maps authentication, malformed, network, timeout, and oversized failures", async () => {
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "hello", settings: {}, fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({}) }) }), /key was not accepted/i);
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "hello", settings: {}, fetchImpl: async () => ({ ok: true, json: async () => ({ candidates: [] }) }) }), /returned no text/i);
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "hello", settings: {}, fetchImpl: async () => { throw new TypeError("offline"); } }), /Could not reach Gemini/i);
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "hello", settings: {}, timeoutMs: 5, fetchImpl: async (_url, options) => new Promise((_resolve, reject) => options.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })))) }), /took too long/i);
  await assert.rejects(() => generateRevision({ apiKey: "x", text: "a".repeat(12001), settings: {}, fetchImpl: async () => ({}) }), /too long/i);
});

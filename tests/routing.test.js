import assert from "node:assert/strict";
import test from "node:test";
import { routeRevision } from "../src/background/routing.js";

const response = (status, payload) => new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } });

test("tries models then providers in visible order and stops after one success", async () => {
  const calls = [];
  const result = await routeRevision({ text: "Bad text", providerKeys: { gemini: "g", openai: "o" }, settings: { primaryProvider: "gemini", fallbackEnabled: true, fallbackProviders: ["openai"], providerModels: { gemini: ["g-1", "g-2"], openai: ["o-1"] } }, fetchImpl: async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    if (calls.length < 3) return response(503, { error: { message: "busy" } });
    return response(200, { choices: [{ message: { content: "Good text" } }] });
  } });
  assert.equal(result.text, "Good text"); assert.equal(result.providerUsed, "openai"); assert.equal(result.modelUsed, "o-1");
  assert.deepEqual(calls.map(({ body }) => body.model || body.contents?.length), [1, 1, "o-1"]);
  assert.equal(calls.length, 3);
});

test("terminal model errors skip remaining models but may use an explicit provider fallback", async () => {
  const calls = [];
  const result = await routeRevision({ text: "Bad", providerKeys: { gemini: "g", groq: "q" }, settings: { primaryProvider: "gemini", fallbackEnabled: true, fallbackProviders: ["groq"], providerModels: { gemini: ["bad-1", "never"], groq: ["good"] } }, fetchImpl: async (url) => {
    calls.push(url); return url.includes("googleapis") ? response(400, { error: { message: "bad model input" } }) : response(200, { choices: [{ message: { content: "Fixed" } }] });
  } });
  assert.equal(result.providerUsed, "groq"); assert.equal(calls.length, 2); assert.equal(calls.some((url) => url.includes("never")), false);
});

test("fallback never runs unless enabled", async () => {
  let calls = 0;
  await assert.rejects(routeRevision({ text: "Bad", providerKeys: { gemini: "g", openai: "o" }, settings: { primaryProvider: "gemini", fallbackEnabled: false, fallbackProviders: ["openai"], providerModels: { gemini: ["g"], openai: ["o"] } }, fetchImpl: async () => { calls += 1; return response(503, {}); } }), /temporarily unavailable/i);
  assert.equal(calls, 1);
});

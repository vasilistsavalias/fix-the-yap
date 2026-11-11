import assert from "node:assert/strict";
import test from "node:test";

test("context-menu journey injects once, captures, generates, and applies", async () => {
  const listeners = {};
  const sent = [];
  const injected = [];
  globalThis.chrome = {
    contextMenus: {
      removeAll: async () => {},
      create: (options) => { listeners.menu = options; },
      onClicked: { addListener: (fn) => { listeners.clicked = fn; } }
    },
    runtime: {
      onInstalled: { addListener: (fn) => { listeners.installed = fn; } },
      onStartup: { addListener: (fn) => { listeners.startup = fn; } },
      onMessage: { addListener: (fn) => { listeners.message = fn; } }
    },
    scripting: { executeScript: async (options) => { injected.push(options); } },
    tabs: { sendMessage: async (_tabId, message) => { sent.push(message); return message.type === "FTY_CAPTURE" ? { text: "This are bad.", replaceable: true } : { ok: true }; } },
    permissions: { contains: async () => true },
    storage: { local: { setAccessLevel: async () => {}, get: async () => ({ providerKeys: { gemini: "test-key" }, settings: { mode: "fix", providerModels: { gemini: ["gemini-test"] } } }) } }
  };
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "This is good." }] } }] }) });

  await import(`../src/background/service-worker.js?test=${Date.now()}`);
  listeners.installed();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(listeners.menu.id, "fix-the-yap");

  listeners.clicked({ menuItemId: "fix-the-yap", selectionText: "This are bad." }, { id: 7 });
  for (let attempt = 0; attempt < 20 && sent.at(-1)?.type !== "FTY_APPLY"; attempt += 1) await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(injected.length, 1);
  assert.deepEqual(sent.map((message) => message.type), ["FTY_CAPTURE", "FTY_STATUS", "FTY_APPLY"]);
  assert.equal(sent.at(-1).revised, "This is good.");
  assert.equal(sent.at(-1).providerUsed, "gemini");
  assert.equal(sent.at(-1).type, "FTY_APPLY");
});

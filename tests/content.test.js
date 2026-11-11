import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";

const source = await readFile(new URL("../src/content/page-action.js", import.meta.url), "utf8");

function page(html) {
  const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://example.com" });
  const listeners = [];
  dom.window.chrome = { runtime: { onMessage: { addListener(fn) { listeners.push(fn); } } } };
  Object.defineProperty(dom.window.navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } });
  dom.window.eval(source);
  return { dom, api: dom.window.__FIX_THE_YAP_TEST__, listeners };
}

test("input replacement preserves surrounding draft and undo restores it", async () => {
  const { dom, api } = page(`<textarea id="draft">Before this are bad after</textarea>`);
  const input = dom.window.document.querySelector("#draft"); input.focus(); input.setSelectionRange(7, 19);
  assert.equal(api.captureSelection().text, "this are bad");
  assert.equal(await api.replaceCapture("this is good"), true);
  assert.equal(input.value, "Before this is good after");
  assert.equal(await api.state.undo(), true);
  assert.equal(input.value, "Before this are bad after");
});

test("contenteditable replaces one range and undo restores it", async () => {
  const { dom, api } = page(`<div id="draft" contenteditable="true">Before <b>bad words</b> after</div>`);
  const boldText = dom.window.document.querySelector("b").firstChild;
  const range = dom.window.document.createRange(); range.selectNodeContents(boldText);
  const selection = dom.window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
  assert.equal(api.captureSelection().text, "bad words");
  assert.equal(await api.replaceCapture("good words"), true);
  assert.equal(dom.window.document.querySelector("#draft").textContent, "Before good words after");
  assert.equal(await api.state.undo(), true);
  assert.equal(dom.window.document.querySelector("#draft").textContent, "Before bad words after");
});

test("waits for a delayed contenteditable browser edit instead of applying a second fallback", async () => {
  const { dom, api } = page(`<div id="draft" contenteditable="true">original words</div>`);
  const draft = dom.window.document.querySelector("#draft");
  const range = dom.window.document.createRange(); range.selectNodeContents(draft);
  const selection = dom.window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
  dom.window.document.execCommand = (_command, _showUi, revised) => {
    dom.window.queueMicrotask(() => {
      if (draft.textContent === "original words") draft.textContent = revised;
      else draft.append(dom.window.document.createTextNode(revised));
    });
    return false;
  };
  api.captureSelection();
  assert.equal(await api.replaceCapture("fixed words"), true);
  assert.equal(draft.textContent, "fixed words");
  dom.window.close();
});

test("controlled input rejection is detected instead of reported as replaced", async () => {
  const { dom, api } = page(`<textarea id="draft">Before this are bad after</textarea>`);
  const input = dom.window.document.querySelector("#draft");
  const controlledValue = input.value;
  input.addEventListener("input", () => { dom.window.queueMicrotask(() => { input.value = controlledValue; }); });
  input.focus(); input.setSelectionRange(7, 19);
  api.captureSelection();
  assert.equal(await api.replaceCapture("this is good"), false);
  assert.equal(input.value, controlledValue);
});

test("apply falls back to clipboard when a controlled input rejects replacement", async () => {
  const { dom, listeners } = page(`<textarea id="draft">Before this are bad after</textarea>`);
  const input = dom.window.document.querySelector("#draft");
  const controlledValue = input.value;
  let copied = "";
  Object.defineProperty(dom.window.navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { copied = text; } } });
  input.addEventListener("input", () => { input.value = controlledValue; });
  input.focus(); input.setSelectionRange(7, 19);
  await new Promise((resolve) => listeners[0]({ type: "FTY_CAPTURE", fallbackText: "" }, {}, resolve));
  const result = await new Promise((resolve) => listeners[0]({ type: "FTY_APPLY", revised: "this is good", settings: { autoReplace: true, autoCopy: false } }, {}, resolve));
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { ok: true, replaced: false, copied: true, message: "Could not replace safely, so the result was copied." });
  assert.equal(input.value, controlledValue);
  assert.equal(copied, "this is good");
  dom.window.close();
});

test("reinjection is idempotent", () => {
  const { dom, listeners } = page(`<textarea>hello</textarea>`);
  dom.window.eval(source);
  assert.equal(listeners.length, 1);
});

test("provider and model attribution is hidden by default and available as an opt-in", async () => {
  const { dom, listeners } = page(`<textarea id="draft">bad words</textarea>`);
  const input = dom.window.document.querySelector("#draft");

  async function apply(showProviderDetails, revised) {
    input.focus(); input.setSelectionRange(0, input.value.length);
    await new Promise((resolve) => listeners[0]({ type: "FTY_CAPTURE", fallbackText: "" }, {}, resolve));
    const response = await new Promise((resolve) => listeners[0]({
      type: "FTY_APPLY", revised, providerUsed: "gemini", providerLabel: "Gemini", modelUsed: "gemini-3.5-flash-lite",
      settings: { autoReplace: true, autoCopy: false, showProviderDetails }
    }, {}, resolve));
    return response.message;
  }

  assert.equal(await apply(false, "fixed words"), "Text replaced.");
  assert.equal(await apply(true, "better words"), "Text replaced with Gemini / gemini-3.5-flash-lite.");
  dom.window.close();
});

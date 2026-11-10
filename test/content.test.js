import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";

const source = await readFile(new URL("../src/content/page-action.js", import.meta.url), "utf8");

function page(html) {
  const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://example.com" });
  const listeners = [];
  dom.window.chrome = { runtime: { onMessage: { addListener(fn) { listeners.push(fn); } } } };
  Object.defineProperty(dom.window.navigator, "clipboard", { value: { writeText: async () => {} } });
  dom.window.eval(source);
  return { dom, api: dom.window.__FIX_THE_YAP_TEST__, listeners };
}

test("input replacement preserves surrounding draft and undo restores it", () => {
  const { dom, api } = page(`<textarea id="draft">Before this are bad after</textarea>`);
  const input = dom.window.document.querySelector("#draft"); input.focus(); input.setSelectionRange(7, 19);
  assert.equal(api.captureSelection().text, "this are bad");
  assert.equal(api.replaceCapture("this is good"), true);
  assert.equal(input.value, "Before this is good after");
  assert.equal(api.state.undo(), true);
  assert.equal(input.value, "Before this are bad after");
});

test("contenteditable replaces one range and undo restores it", () => {
  const { dom, api } = page(`<div id="draft" contenteditable="true">Before <b>bad words</b> after</div>`);
  const boldText = dom.window.document.querySelector("b").firstChild;
  const range = dom.window.document.createRange(); range.selectNodeContents(boldText);
  const selection = dom.window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
  assert.equal(api.captureSelection().text, "bad words");
  assert.equal(api.replaceCapture("good words"), true);
  assert.equal(dom.window.document.querySelector("#draft").textContent, "Before good words after");
  assert.equal(api.state.undo(), true);
  assert.equal(dom.window.document.querySelector("#draft").textContent, "Before bad words after");
});

test("reinjection is idempotent", () => {
  const { dom, listeners } = page(`<textarea>hello</textarea>`);
  dom.window.eval(source);
  assert.equal(listeners.length, 1);
});

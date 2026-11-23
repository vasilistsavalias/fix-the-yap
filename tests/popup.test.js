import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile("src/popup/index.html", "utf8");
const css = await readFile("src/popup/popup.css", "utf8");
const js = await readFile("src/popup/popup.js", "utf8");

test("popup exposes the Skip-family provider, mode, advanced, tour, release, and confirmation contracts", () => {
  for (const contract of ["primary-provider", "provider-key", "test-provider", "mode-cards", "advanced-toggle", "show-provider-details", "model-provider-tabs", "model-options", "fallback-list", "tour-dialog", "release-dialog", "confirm-dialog"]) assert.match(html, new RegExp(contract));
  assert.match(html, /role="radiogroup"/); assert.match(html, /role="status"/); assert.match(html, /aria-expanded="false"/);
  assert.equal((html.match(/<section class="tour-slide(?: active)?"/g) || []).length, 4);
  assert.doesNotMatch(html, /id="model-order"/);
});

test("popup has adaptive semantic tokens and bounded reduced motion", () => {
  assert.match(css, /prefers-color-scheme:dark/); assert.match(css, /prefers-reduced-motion:reduce/); assert.match(css, /150ms|180ms/); assert.doesNotMatch(css, /transition\s*:\s*all/i);
});

test("popup keeps the fixed Chrome extension width without a circular percentage cap", () => {
  assert.match(css, /body\{width:380px;min-width:380px/);
  assert.doesNotMatch(css, /body\{[^}]*max-width:100%/);
  assert.doesNotMatch(css, /html\{width:100%/);
});

test("popup migrates legacy storage and requests only the selected provider origin", () => {
  assert.match(js, /migrateStorage/); assert.match(js, /chrome\.permissions\.request/); assert.match(js, /PROVIDERS\[id\]\.origin/); assert.match(js, /chrome\.storage\.local\.clear/);
});

test("popup offers provider model discovery, exact IDs, and a versioned first-run tour", () => {
  assert.match(js, /renderModelPicker/); assert.match(js, /role", "tab/); assert.match(js, /Provider catalog/);
  assert.match(js, /modelCatalogs/); assert.match(html, /id="custom-model"/); assert.match(html, /id="add-model"/);
  assert.match(js, /tourSeenVersion/); assert.match(js, /stored\.tourSeenVersion !== manifest\.version/);
  assert.match(html, /Clear keys and settings/); assert.match(html, /every saved provider API key/);
});

import { DEFAULT_SETTINGS, normalizeSettings } from "../shared/core.js";
import { GEMINI_ORIGIN } from "../background/gemini.js";

const $ = (selector) => document.querySelector(selector);
const apiKey = $("#api-key");
const keyState = $("#key-state");
const customWrap = $("#custom-wrap");
const customPrompt = $("#custom-prompt");
let saveTimer;

function currentSettings() {
  return normalizeSettings({
    mode: $("input[name=mode]:checked")?.value,
    customPrompt: customPrompt.value,
    autoReplace: $("#auto-replace").checked,
    autoCopy: $("#auto-copy").checked
  });
}

function showCustom() { customWrap.classList.toggle("visible", $("input[name=mode]:checked")?.value === "custom"); }

function markKey(message, tone) {
  keyState.textContent = message;
  keyState.className = `status ${tone}`;
}

function queueSave() {
  clearTimeout(saveTimer);
  $("#save-state").textContent = "Saving…";
  saveTimer = setTimeout(async () => {
    await chrome.storage.local.set({ apiKey: apiKey.value.trim(), settings: currentSettings() });
    $("#save-state").textContent = "All changes saved ✓";
  }, 180);
}

async function load() {
  const stored = await chrome.storage.local.get(["apiKey", "settings", "keyVerified"]);
  const settings = normalizeSettings(stored.settings || DEFAULT_SETTINGS);
  apiKey.value = stored.apiKey || "";
  $(`input[name=mode][value=${settings.mode}]`).checked = true;
  customPrompt.value = settings.customPrompt;
  $("#auto-replace").checked = settings.autoReplace;
  $("#auto-copy").checked = settings.autoCopy;
  showCustom();
  if (stored.keyVerified) markKey("Connected", "good");
}

$("#toggle-key").addEventListener("click", () => {
  const reveal = apiKey.type === "password";
  apiKey.type = reveal ? "text" : "password";
  $("#toggle-key").textContent = reveal ? "Hide" : "Show";
  $("#toggle-key").setAttribute("aria-label", `${reveal ? "Hide" : "Show"} API key`);
});

$("#test-key").addEventListener("click", async () => {
  const button = $("#test-key");
  const key = apiKey.value.trim();
  if (!key) { markKey("Add a key", "bad"); return; }
  button.disabled = true; button.textContent = "Testing…"; markKey("Testing", "neutral");
  try {
    const granted = await chrome.permissions.request({ origins: [GEMINI_ORIGIN] });
    if (!granted) throw new Error("Gemini access was not allowed.");
    const result = await chrome.runtime.sendMessage({ type: "FTY_TEST_KEY", apiKey: key });
    if (!result?.ok) throw new Error(result?.error || "Key test failed.");
    await chrome.storage.local.set({ apiKey: key, settings: currentSettings(), keyVerified: true });
    markKey("Connected", "good");
  } catch (error) { markKey("Not connected", "bad"); $("#save-state").textContent = error.message; }
  finally { button.disabled = false; button.textContent = "Test Gemini"; }
});

document.addEventListener("input", (event) => {
  if (event.target.matches("input[name=mode], #custom-prompt, #auto-replace, #auto-copy, #api-key")) {
    if (event.target === apiKey) { markKey("Not tested", "neutral"); void chrome.storage.local.remove("keyVerified"); }
    showCustom(); queueSave();
  }
});

$("#clear-data").addEventListener("click", () => $("#confirm-dialog").showModal());
$("#confirm-clear").addEventListener("click", async () => {
  await chrome.storage.local.clear();
  apiKey.value = "";
  $(`input[name=mode][value=${DEFAULT_SETTINGS.mode}]`).checked = true;
  customPrompt.value = ""; $("#auto-replace").checked = true; $("#auto-copy").checked = false;
  showCustom(); markKey("Not tested", "neutral"); $("#save-state").textContent = "Saved data cleared.";
});

function showInfo(html) { $("#info-content").innerHTML = html; $("#info-dialog").showModal(); }
$("#tour").addEventListener("click", () => showInfo(`<h2>How it works</h2><div class="tour-step"><strong>1</strong><span>Select text in an input, text box, or editable area.</span></div><div class="tour-step"><strong>2</strong><span>Right-click and choose <b>Fix the Yap!</b></span></div><div class="tour-step"><strong>3</strong><span>Review the replacement. Undo it from the toast if needed.</span></div><p>Only the text you select is sent to Gemini.</p>`));
$("#whats-new").addEventListener("click", () => showInfo(`<h2>What's new</h2><div class="release"><b>v0.1.0 · First private release</b><p>Four writing modes, exact replacement, undo, clipboard fallback, and Gemini BYOK setup.</p></div>`));

void load();

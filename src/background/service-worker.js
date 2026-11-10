import { DEFAULT_SETTINGS, normalizeSettings } from "../shared/core.js";
import { GEMINI_ORIGIN, generateRevision, testKey } from "./gemini.js";

const MENU_ID = "fix-the-yap";

async function createMenu() {
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: MENU_ID, title: "Fix the Yap!", contexts: ["selection", "editable"] });
}

chrome.runtime.onInstalled.addListener(() => { createMenu().catch(console.error); });
chrome.runtime.onStartup.addListener(() => { createMenu().catch(console.error); });

async function sendToTab(tabId, message) {
  return chrome.tabs.sendMessage(tabId, message);
}

async function ensurePageAction(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ["content/page-action.js"] });
}

async function readLocal() {
  const stored = await chrome.storage.local.get(["apiKey", "settings"]);
  return { apiKey: stored.apiKey || "", settings: normalizeSettings(stored.settings || DEFAULT_SETTINGS) };
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  void runRevision(info, tab.id);
});

async function runRevision(info, tabId) {
  try {
    await ensurePageAction(tabId);
    const capture = await sendToTab(tabId, { type: "FTY_CAPTURE", fallbackText: info.selectionText || "" });
    if (!capture?.text?.trim()) throw new Error("Select some text first.");
    await sendToTab(tabId, { type: "FTY_STATUS", state: "loading", message: "Cleaning it up…" });
    const allowed = await chrome.permissions.contains({ origins: [GEMINI_ORIGIN] });
    if (!allowed) throw new Error("Open Fix the Yap! and connect Gemini first.");
    const { apiKey, settings } = await readLocal();
    const revised = await generateRevision({ apiKey, text: capture.text, settings });
    await sendToTab(tabId, { type: "FTY_APPLY", revised, settings });
  } catch (error) {
    try { await ensurePageAction(tabId); await sendToTab(tabId, { type: "FTY_STATUS", state: "error", message: error.message || "Could not fix this text." }); } catch { /* restricted browser page */ }
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "FTY_TEST_KEY") return false;
  testKey(message.apiKey).then(() => sendResponse({ ok: true })).catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

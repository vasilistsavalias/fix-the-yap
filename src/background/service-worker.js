import { DEFAULT_SETTINGS, PROVIDERS, migrateStorage, normalizeSettings } from "../shared/core.js";
import { discoverProviderModels, testProviderKey } from "./providers.js";
import { routeRevision } from "./routing.js";

const MENU_ID = "fix-the-yap";
async function protectStorage() { await chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" }); }
async function createMenu() { await chrome.contextMenus.removeAll(); chrome.contextMenus.create({ id: MENU_ID, title: "Fix the Yap!", contexts: ["selection", "editable"] }); }
chrome.runtime.onInstalled.addListener(() => { void Promise.all([protectStorage(), createMenu()]); });
chrome.runtime.onStartup.addListener(() => { void Promise.all([protectStorage(), createMenu()]); });
void protectStorage();

async function ensurePageAction(tabId) { await chrome.scripting.executeScript({ target: { tabId }, files: ["content/page-action.js"] }); }
async function sendToTab(tabId, message) { return chrome.tabs.sendMessage(tabId, message); }
async function readLocal() { return migrateStorage(await chrome.storage.local.get(["apiKey", "providerKeys", "providerStatus", "settings"])); }

chrome.contextMenus.onClicked.addListener((info, tab) => { if (info.menuItemId === MENU_ID && tab?.id) void runRevision(info, tab.id); });

async function runRevision(info, tabId) {
  try {
    await ensurePageAction(tabId);
    const capture = await sendToTab(tabId, { type: "FTY_CAPTURE", fallbackText: info.selectionText || "" });
    if (!capture?.text?.trim()) throw new Error("Select some text first.");
    const { providerKeys, settings } = await readLocal();
    const origins = [settings.primaryProvider, ...(settings.fallbackEnabled ? settings.fallbackProviders : [])].filter((id) => providerKeys[id]).map((id) => PROVIDERS[id].origin);
    if (origins.length && !await chrome.permissions.contains({ origins })) throw new Error("Open Fix the Yap! and reconnect the configured provider first.");
    await sendToTab(tabId, { type: "FTY_STATUS", state: "loading", message: `Cleaning it up with ${PROVIDERS[settings.primaryProvider].label}…` });
    const result = await routeRevision({ text: capture.text, settings, providerKeys });
    const applied = await sendToTab(tabId, { type: "FTY_APPLY", revised: result.text, settings, providerUsed: result.providerUsed, providerLabel: PROVIDERS[result.providerUsed].label, modelUsed: result.modelUsed });
    if (!applied?.ok) throw new Error(applied?.message || "Could not replace or copy the result.");
  } catch (error) {
    try { await ensurePageAction(tabId); await sendToTab(tabId, { type: "FTY_STATUS", state: "error", message: error.message || "Could not fix this text." }); } catch { /* Restricted page. */ }
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "FTY_TEST_PROVIDER") return false;
  const settings = normalizeSettings(message.settings || DEFAULT_SETTINGS);
  testProviderKey({ providerId: message.providerId, apiKey: message.apiKey, model: settings.providerModels[message.providerId]?.[0] })
    .then(async () => {
      try {
        const models = await discoverProviderModels({ providerId: message.providerId, apiKey: message.apiKey });
        sendResponse({ ok: true, models });
      } catch (error) {
        sendResponse({ ok: true, models: [], discoveryError: error.message });
      }
    }).catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

export { readLocal, runRevision };

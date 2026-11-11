chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "HARNESS_RUN" || !sender.tab?.id) return false;
  void (async () => {
    try {
      const tabId = sender.tab.id;
      await chrome.scripting.executeScript({ target: { tabId }, files: ["page-action.js"] });
      const capture = await chrome.tabs.sendMessage(tabId, { type: "FTY_CAPTURE", fallbackText: "" });
      const applied = await chrome.tabs.sendMessage(tabId, { type: "FTY_APPLY", revised: message.revised, settings: message.settings });
      sendResponse({ ok: true, capture, applied });
    } catch (error) { sendResponse({ ok: false, error: error.message }); }
  })();
  return true;
});

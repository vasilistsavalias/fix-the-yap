window.addEventListener("message", (event) => {
  if (event.source !== window || event.data?.source !== "fix-the-yap-browser-harness") return;
  chrome.runtime.sendMessage({ type: "HARNESS_RUN", revised: event.data.revised, settings: event.data.settings }, (result) => {
    window.postMessage({ source: "fix-the-yap-browser-harness-result", requestId: event.data.requestId, result }, "*");
  });
});

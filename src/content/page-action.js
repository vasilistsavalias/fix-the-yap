(() => {
  if (window.__FIX_THE_YAP_INSTALLED__) return;
  window.__FIX_THE_YAP_INSTALLED__ = true;

  const state = { capture: null, undo: null, toastTimer: null };

  function dispatchEdit(target) {
    target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertReplacementText" }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function captureSelection(fallbackText = "") {
    const active = document.activeElement;
    if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
      const start = active.selectionStart ?? 0;
      const end = active.selectionEnd ?? start;
      const text = active.value.slice(start, end) || fallbackText;
      state.capture = { kind: "control", target: active, start, end, text, originalValue: active.value };
      return { text, replaceable: Boolean(text) };
    }

    const selection = window.getSelection();
    if (selection?.rangeCount && !selection.isCollapsed) {
      const range = selection.getRangeAt(0).cloneRange();
      const text = selection.toString() || fallbackText;
      const root = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;
      const editable = root?.closest?.("[contenteditable]:not([contenteditable='false'])");
      state.capture = { kind: editable ? "editable" : "copy", target: editable || null, range, text };
      return { text, replaceable: Boolean(editable && text) };
    }

    state.capture = { kind: "copy", text: fallbackText };
    return { text: fallbackText, replaceable: false };
  }

  function setNativeValue(target, value) {
    const proto = target instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    setter?.call(target, value);
  }

  function replaceCapture(revised) {
    const capture = state.capture;
    if (!capture || !capture.text) return false;
    if (capture.kind === "control") {
      const { target, start, end, text } = capture;
      if (!target.isConnected || target.value.slice(start, end) !== text) return false;
      const before = target.value;
      const next = before.slice(0, start) + revised + before.slice(end);
      setNativeValue(target, next);
      target.focus();
      target.setSelectionRange(start + revised.length, start + revised.length);
      dispatchEdit(target);
      state.undo = () => {
        if (!target.isConnected || target.value !== next) return false;
        setNativeValue(target, before);
        target.focus();
        target.setSelectionRange(start, end);
        dispatchEdit(target);
        return true;
      };
      return true;
    }
    if (capture.kind === "editable") {
      const { range, target } = capture;
      if (!target?.isConnected || !range.startContainer.isConnected) return false;
      const original = range.cloneContents();
      const node = document.createTextNode(revised);
      range.deleteContents();
      range.insertNode(node);
      const caret = document.createRange();
      caret.setStartAfter(node); caret.collapse(true);
      const selection = window.getSelection();
      selection.removeAllRanges(); selection.addRange(caret);
      dispatchEdit(target);
      state.undo = () => {
        if (!node.isConnected) return false;
        const undoRange = document.createRange();
        undoRange.selectNode(node);
        undoRange.deleteContents();
        undoRange.insertNode(original.cloneNode(true));
        dispatchEdit(target);
        return true;
      };
      return true;
    }
    return false;
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  }

  function toast(message, tone = "info", withUndo = false) {
    let host = document.getElementById("fix-the-yap-toast-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "fix-the-yap-toast-host";
      host.style.all = "initial";
      host.style.position = "fixed";
      host.style.zIndex = "2147483647";
      host.style.right = "20px";
      host.style.bottom = "20px";
      document.documentElement.append(host);
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = `<style>
        .toast{box-sizing:border-box;display:flex;align-items:center;gap:12px;max-width:360px;padding:13px 14px;border:1px solid #334a70;border-radius:14px;background:#0f1c31;color:#f8fbff;font:600 14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 16px 44px #02061766;animation:in .18s ease-out}
        .toast[data-tone=success]{border-color:#1fc58b}.toast[data-tone=error]{border-color:#f87171}.dot{width:9px;height:9px;border-radius:50%;background:#60a5fa;flex:none}.toast[data-tone=success] .dot{background:#34d399}.toast[data-tone=error] .dot{background:#f87171}
        span{flex:1}button{border:0;border-radius:9px;padding:6px 9px;background:#223653;color:#fff;font:700 12px system-ui;cursor:pointer}button:hover{background:#2e4a73}.close{background:transparent;color:#a9b8d0;font-size:16px;padding:2px 4px}@keyframes in{from{opacity:0;transform:translateY(8px)}}@media(prefers-reduced-motion:reduce){.toast{animation:none}}
      </style><div class="toast" role="status" aria-live="polite"><i class="dot"></i><span></span><button class="undo" type="button">Undo</button><button class="close" type="button" aria-label="Dismiss">×</button></div>`;
      root.querySelector(".close").addEventListener("click", () => host.remove());
      root.querySelector(".undo").addEventListener("click", () => {
        const undone = state.undo?.();
        toast(undone ? "Original text restored." : "This edit can no longer be undone.", undone ? "success" : "error");
      });
    }
    const root = host.shadowRoot;
    const box = root.querySelector(".toast");
    box.dataset.tone = tone;
    root.querySelector("span").textContent = message;
    root.querySelector(".undo").hidden = !withUndo;
    clearTimeout(state.toastTimer);
    if (tone !== "loading") state.toastTimer = setTimeout(() => host.remove(), withUndo ? 12000 : 6000);
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "FTY_CAPTURE") {
      sendResponse(captureSelection(message.fallbackText));
      return false;
    }
    if (message?.type === "FTY_STATUS") {
      toast(message.message, message.state === "error" ? "error" : message.state);
      sendResponse({ ok: true });
      return false;
    }
    if (message?.type === "FTY_APPLY") {
      void (async () => {
        const replaced = message.settings?.autoReplace !== false && replaceCapture(message.revised);
        const shouldCopy = message.settings?.autoCopy === true || !replaced;
        const copied = shouldCopy ? await copyText(message.revised) : false;
        const result = replaced
          ? (copied ? "Text replaced and copied." : "Text replaced.")
          : (copied ? "Could not replace safely, so the result was copied." : "Could not replace or copy the result.");
        toast(result, replaced || copied ? "success" : "error", replaced);
        sendResponse({ ok: replaced || copied, replaced, copied });
      })();
      return true;
    }
    return false;
  });

  window.__FIX_THE_YAP_TEST__ = { captureSelection, replaceCapture, state };
})();

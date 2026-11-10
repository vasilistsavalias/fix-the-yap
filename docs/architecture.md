# Architecture

Fix the Yap is a framework-free Manifest V3 extension. It has no backend.

## Runtime flow

1. Chrome creates one context-menu item during install or startup.
2. A user selects text and explicitly invokes **Fix the Yap!**.
3. The service worker receives temporary `activeTab` access for that tab and injects the page action only then.
4. The page action captures the exact editable selection and keeps enough local state for one undo.
5. The service worker reads the locally stored key and settings and sends only that selection to Gemini.
6. The page action replaces the captured range once. If the page changed or replacement cannot be proved safe, it copies the result instead.

The source diagram is [pipeline.svg](../assets/brand/pipeline.svg).

## Trust boundaries

- Page scripts cannot read extension storage.
- The API key is sent in the `x-goog-api-key` header, never a URL.
- The Gemini host is an optional permission requested from an explicit popup click.
- There are no persistent content scripts or broad page host permissions.
- Selected text is treated as untrusted data in the prompt.
- No text, response, key, or history is logged or retained by the extension.

## Editing strategy

Inputs and textareas use the platform's native value setter and input/change events so modern frameworks observe the update. Contenteditable selections use a DOM `Range`; only that range is replaced with a text node. Undo restores the exact previous control value or cloned range contents. If the original selection no longer matches, replacement is refused and the clipboard fallback is used.

Proprietary canvas editors such as Google Docs are not claimed as supported because their editing model is not a normal DOM input or contenteditable surface.

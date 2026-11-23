# Architecture

Fix the Yap is a framework-free Manifest V3 extension with no backend.

## Runtime flow

1. Chrome creates one context-menu item.
2. The user selects text and explicitly invokes the extension.
3. The service worker uses temporary `activeTab` access to inject the page action.
4. The page action captures the exact selection once.
5. The service worker reads trusted local settings and builds one editing prompt.
6. The router tries configured models and providers in visible order. Only explicitly enabled provider fallback can cross providers.
7. The first valid result stops routing and is sent back to the page once.
8. The page action replaces the captured range or copies the result when replacement cannot be proved safe.

The source diagram is [text-editing-pipeline.svg](../../assets/diagrams/text-editing-pipeline.svg).

## Ownership

- `src/shared/core.js` owns modes, provider metadata, settings migration, validation, and prompts.
- `src/background/providers.js` owns request shapes, authentication headers, compatible model discovery, response parsing, timeouts, and provider errors.
- `src/background/routing.js` owns ordered bounded fallback and provider/model attribution.
- `src/background/service-worker.js` owns Chrome events, optional-permission checks, local settings, and page orchestration.
- `src/content/page-action.js` owns selection capture, safe replacement, clipboard fallback, Undo, and the page toast.
- `src/popup/` owns provider setup and preferences.

## Trust boundaries

Page scripts cannot read extension storage. Chrome storage is restricted to trusted extension contexts. Provider access is optional and requested only from the popup. Keys are sent in headers, never URLs, and the extension does not log prompts, responses, or credentials.

Selected text is untrusted prompt data. Model output is inserted as plain text, never HTML. Proprietary canvas editors are not claimed as supported.

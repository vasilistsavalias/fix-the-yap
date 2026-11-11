# Development and testing

## Setup

```powershell
npm ci
npm run build
```

Load `dist/fix-the-yap` as an unpacked extension. Rebuild and press Reload on `chrome://extensions` after source changes.

## Quality suite

```powershell
npm run lint
npm test
npm run assets
npm run browser:harness
npm run package
```

`npm run check` runs that sequence. Tests cover settings migration, prompt isolation, all provider request contracts, key tests, ordered fallback, terminal and retryable failures, exact replacement, duplicate injection protection, Undo, permissions, popup semantics, reduced motion, and secret patterns.

## Manual browser matrix

Use a normal HTTPS fixture with an input, textarea, and contenteditable area. Verify:

- the popup scrolls and reflows without horizontal clipping;
- keyboard focus reaches every control in logical order;
- provider, key, model order, fallback order, modes, and clipboard settings survive reopen;
- Advanced settings and the key guide are actually hidden when collapsed;
- tour, release notes, and clear confirmation restore focus when closed;
- input, textarea, and contenteditable selections change exactly once;
- surrounding draft text is untouched and Undo restores the original;
- copy-only and unsafe replacement use the clipboard fallback;
- light, dark, and reduced-motion preferences remain usable.

Provider contract tests use fake responses. Live calls use only a key the user enters in Chrome and consume that user's quota.

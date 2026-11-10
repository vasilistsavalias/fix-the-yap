# Development and testing

## Setup

```powershell
npm install
npm run build
```

Load `dist/fix-the-yap` as an unpacked extension. After source changes, rebuild and press Reload on `chrome://extensions`.

## Verification

```powershell
npm run lint
npm test
npm run package
```

The automated suite covers prompt isolation, settings normalization, provider requests and errors, exact replacement, duplicate injection protection, undo, manifest permissions, and secret-pattern checks.

For manual acceptance, use a normal HTTPS page with an input, textarea, and contenteditable area. Confirm surrounding text remains unchanged, the replacement occurs once, Undo restores the draft, and copy-only mode leaves the page untouched. A live Gemini request consumes the user's own provider quota; unit tests use a fake fetch and never a real key.

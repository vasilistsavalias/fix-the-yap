<div align="center">
  <img src="assets/brand/fix-the-yap.svg" width="128" alt="Fix the Yap! logo">
  <h1>Fix the Yap!</h1>
  <h3>You write it. We clean it up.</h3>
  <p>Fix grammar, polish wording, shorten text, or apply a custom instruction without leaving the page.</p>
  <p><strong>Fix grammar · Improve clarity · Make it concise</strong></p>
  <p>Privacy first · Your key, your provider · Open source</p>
  <p><a href="https://chromewebstore.google.com/detail/fix-the-yap/dailkhabeempackjlklpjjhndbeojlcd"><strong>Install from the Chrome Web Store</strong></a></p>
</div>

<p align="center">
  <img src="https://cdn.simpleicons.org/javascript/F7DF1E" height="32" alt="JavaScript" title="JavaScript">
  &nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/googlechrome/4285F4" height="32" alt="Google Chrome" title="Chrome Extension">
  &nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" height="32" alt="Node.js" title="Node.js">
  &nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/eslint/4B32C3" height="32" alt="ESLint" title="ESLint">
  &nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/githubactions/2088FF" height="32" alt="GitHub Actions" title="GitHub Actions">
</p>

![Fix the Yap! improving explicitly selected text](store-assets/screenshots/01-one-click.png)

Fix the Yap! is an open-source Chrome extension for people who want cleaner writing without sending an entire page or draft to an AI service. Select the exact text you want to improve, right-click **Fix the Yap!**, review the proposed rewrite, and then replace the selection or copy the result.

![Fix the Yap! writing modes and provider setup](store-assets/screenshots/02-modes.png)

> **No collection. No tracking. No developer backend.** The extension developer cannot see your keys, selected text, rewrites, pages, or settings. Provider processing remains subject to the provider you configure.

This project is independent and is not affiliated with or endorsed by Google, OpenAI, xAI, Groq, or OpenRouter.

## What it does

- Processes only text you explicitly select and submit from the context menu.
- Offers Fix grammar, Polish, Make concise, and custom-instruction workflows.
- Shows the proposed rewrite before you decide whether to replace or copy it.
- Replaces only the captured selection and refuses stale or unverified edits.
- Falls back to the clipboard when the page cannot be edited safely.
- Supports ordered provider and model fallbacks that you control.

![Fix the Yap! safe review, replacement, and Undo workflow](store-assets/screenshots/04-undo.png)

## Install locally

Requirements: Chrome or another Chromium browser with Manifest V3 support, plus Node.js 20 or newer.

```bash
git clone https://github.com/vasilistsavalias/fix-the-yap.git
cd fix-the-yap
npm install
npm run build
```

Then:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked** and choose `dist/fix-the-yap`.
4. Open the extension, choose a provider, paste your own API key, and select **Test**.
5. Select text on a normal webpage, right-click it, and choose **Fix the Yap!**.

See the [guided setup](docs/tutorials/getting-started.md) for provider-specific instructions and troubleshooting.

## Choose your provider

| Provider | Access model | Writing modes | Request format |
|---|---|---:|---|
| Gemini | Free tier and paid quotas | All modes | Gemini `generateContent` JSON |
| OpenAI | Pay as you go | All modes | Chat Completions JSON |
| Groq | Free developer allowance and paid usage | All modes | Chat Completions JSON |
| OpenRouter | Free and paid models | All modes | Chat Completions JSON |
| xAI | Pay as you go | All modes | Chat Completions JSON |

Availability, quotas, pricing, model names, and provider retention rules are controlled by each provider and can change. Read the [provider reference](docs/reference/providers.md) before enabling fallbacks.

## Fallbacks you control

The selected text is captured and validated once. If a temporary provider or model failure occurs, the same editing request can move through your configured fallback order. The first valid rewrite stops routing, and provider fallback remains off until you explicitly enable it.

## How it works

![Fix the Yap! selected-text editing pipeline](assets/diagrams/text-editing-pipeline.svg)

See [Architecture](docs/explanation/architecture.md) for the selection snapshot, provider flow, replacement safeguards, and trust boundaries.

## Development

```bash
npm install
npm run check
npm run package
```

| Command | Result |
|---|---|
| `npm test` | Runs behavior and security regression tests |
| `npm run lint` | Lints extension source, tools, and tests |
| `npm run build` | Produces `dist/fix-the-yap/` |
| `npm run package` | Produces a versioned Chrome Web Store ZIP in `dist/` |
| `npm run check` | Runs lint, tests, assets, browser harness, and release packaging |

Read [Development](docs/how-to/development.md) before changing selection capture, provider requests, permissions, replacement behavior, or storage contracts.

## Repository layout

```text
src/                 Manifest V3 extension source
tools/               deterministic build, test-harness, asset, and ZIP tooling
tests/               Node, JSDOM, and browser-harness behavior tests
docs/                user, architecture, maintainer, and research docs
assets/brand/         editable product logo source
store-assets/         Chrome Web Store copy and synthetic screenshots
dist/                 generated release output; never committed
```

## Privacy and security

![Fix the Yap! privacy and provider flow](store-assets/screenshots/03-privacy.png)

- No extension account, analytics, advertising, or rewrite history.
- No API key ships with the extension.
- Only explicitly selected text goes over HTTPS directly to providers you configure.
- The extension never reads your clipboard; it can only copy a finished rewrite when requested or when safe replacement is unavailable.
- Advanced fallback may send the same selected text to the next provider you configured after a retryable failure.

Read the [Privacy Policy](PRIVACY.md), [Security Policy](SECURITY.md), and [privacy and permissions reference](docs/reference/privacy-and-permissions.md).

## Documentation

- [Documentation hub](docs/index.md)
- [Getting started](docs/tutorials/getting-started.md)
- [Architecture](docs/explanation/architecture.md)
- [Provider reference](docs/reference/providers.md)
- [Privacy and permissions](docs/reference/privacy-and-permissions.md)
- [Development guide](docs/how-to/development.md)
- [Release runbook](docs/operations/releasing.md)
- [Research and official sources](docs/research/platform-and-provider-sources.md)

## Contributing

Bug reports and focused pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and never include API keys, private text, authenticated page content, or screenshots containing real conversations in an issue.

## License

Released under the [GNU General Public License v3.0](LICENSE). Provider names and service marks belong to their respective owners.

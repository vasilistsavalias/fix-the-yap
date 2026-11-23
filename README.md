# Fix the Yap!

> You write it. We clean it up.

Fix the Yap! is a small Chrome extension for improving selected text without leaving the page. Select the words, right-click, and choose **Fix the Yap!**. It can correct grammar, polish the wording, make it shorter, or follow a custom instruction.

**[Install Fix the Yap! from the Chrome Web Store](https://chromewebstore.google.com/detail/fix-the-yap/dailkhabeempackjlklpjjhndbeojlcd)**

It is the writing-focused sibling of [Skip the Yap!](https://github.com/vasilistsavalias/skip-the-yap), with the same compact product language and privacy boundary.

![Fix the Yap processing pipeline](assets/diagrams/text-editing-pipeline.svg)

## What it does

- Works with normal inputs, textareas, and contenteditable areas.
- Replaces only the captured selection and leaves the surrounding draft alone.
- Falls back to the clipboard when safe replacement is not possible.
- Keeps an Undo action nearby after a replacement.
- Supports Gemini, OpenAI, Groq, OpenRouter, and xAI with your own key.
- Lets you order model and provider fallbacks explicitly.

## Privacy, plainly

There is no Fix the Yap backend, account, analytics, advertising, or text history. Keys and preferences stay in Chrome's local extension storage. Only text you explicitly select is sent directly to providers you configure.

Browser-held API keys are less secure than keys behind a trusted backend. Use a dedicated restricted or spend-limited key where your provider supports it, and revoke it if you suspect exposure. Provider terms and data practices still apply.

## Try it locally

```powershell
npm install
npm run build
```

Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select `dist/fix-the-yap`. Open the popup, connect one provider, then select text on a normal HTTPS page and use the context menu.

Chrome blocks extensions on internal pages such as `chrome://settings`.

## Development

Node.js 20 or newer is required.

```powershell
npm ci
npm run check
```

`npm run package` builds the unpacked extension and a deterministic versioned ZIP under `dist/`.

## Documentation

- [Getting started](docs/tutorials/getting-started.md)
- [Architecture](docs/explanation/architecture.md)
- [Providers](docs/reference/providers.md)
- [Privacy and permissions](docs/reference/privacy-and-permissions.md)
- [Development and testing](docs/how-to/development.md)
- [Release process](docs/operations/releasing.md)
- [Store listing and assets](store-assets/listing.md)

Licensed under GPL-3.0.

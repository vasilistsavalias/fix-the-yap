# Fix the Yap!

> You write it. We clean it up.

Fix the Yap! is a small Chrome extension for fixing grammar, polishing wording, or shortening selected text without leaving the page. Select the text, right-click, and choose **Fix the Yap!**. The result replaces that exact selection once, with an Undo action nearby.

It is the writing-focused sibling of [Skip the Yap!](https://github.com/vasilistsavalias/skip-the-yap): the same product family and privacy posture, without carrying over any audio or Meta-specific code.

![Fix the Yap processing pipeline](assets/brand/pipeline.svg)

## What it does

- Fix grammar, spelling, punctuation, and obvious typos.
- Polish clarity and flow without flattening your voice.
- Make selected text more concise.
- Follow a custom editing instruction.
- Replace text in standard inputs, textareas, and contenteditable surfaces.
- Fall back to the clipboard when safe replacement is not possible.
- Let you undo a replacement from the on-page toast.

## Privacy, plainly

There is no Fix the Yap backend, account, analytics, advertising, or remote history. Your Gemini API key and preferences stay in Chrome's local extension storage. Only text you explicitly select is sent over HTTPS directly to Gemini when you invoke the context-menu action. Gemini's own terms and data practices still apply.

## Install locally

1. Run `npm install` and `npm run build`.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select `dist/fix-the-yap`.
4. Open the popup, add your Gemini API key, and press **Test Gemini**.
5. Select text on a normal web page, right-click, and choose **Fix the Yap!**.

Chrome blocks extensions on internal pages such as `chrome://settings`. Use a regular HTTPS page for testing.

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm run check
```

`npm run package` produces the loadable directory and a deterministic versioned ZIP under `dist/`.

## Documentation

- [Architecture](docs/architecture.md)
- [Development and testing](docs/development.md)
- [Release process](docs/release.md)
- [Privacy policy](PRIVACY.md)
- [Security policy](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

Licensed under GPL-3.0.

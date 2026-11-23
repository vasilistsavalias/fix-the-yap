# Chrome Web Store submission guide

Use the canonical ZIP attached to the GitHub `v1.0.2` release. Do not rebuild it.

## Store listing

- **Name:** Fix the Yap!
- **Summary:** Fix grammar, polish wording, or shorten selected text without leaving the page.
- **Category:** Productivity
- **Language:** English
- **Homepage:** https://vasilistsavalias.github.io/yap-tools-site/
- **Support:** https://github.com/vasilistsavalias/yap-tools-site/issues

Copy the complete overview from `store-assets/listing.md` under **Overview**, stopping before **Assets** and **Dashboard URLs**.

## Images

- Icon: `dist/fix-the-yap/icons/icon128.png`
- Screenshots, in filename order: `store-assets/screenshots/`
- Small promotional tile: `store-assets/promo-small.png`
- Marquee promotional image: `store-assets/promo-marquee.png`

## Privacy

- **Single purpose:** Improve only text explicitly selected by the user and return the revised text to the same page or clipboard.
- **Privacy policy:** https://vasilistsavalias.github.io/yap-tools-site/privacy/fix-the-yap.html
- Select: Authentication information, Personal communications, Website content.
- Select all Limited Use certifications described in `store-assets/privacy-disclosures.md`.

## Permission justifications

- **activeTab:** Access only the active page where the user invoked Fix the Yap for selected text.
- **clipboardWrite:** Copy the revised text when requested or when safe page replacement is unavailable. The extension never reads the clipboard.
- **contextMenus:** Add the user-invoked Fix the Yap action to Chrome's right-click menu.
- **scripting:** Inject the replacement helper only after the user invokes the context-menu action.
- **storage:** Store provider keys and preferences locally in Chrome extension storage.
- **Optional provider hosts:** Send selected text only to providers configured and approved by the user.

## Test instructions

1. Open a normal HTTPS page with a textarea or contenteditable field.
2. Open Fix the Yap, select Gemini, paste the dedicated reviewer key supplied below, and click Test Gemini.
3. Type `this are a quick test`, select it, right-click, and choose Fix the Yap!.
4. Confirm the selected text is replaced once with corrected text.
5. Click Undo and confirm the original text returns.
6. Open Advanced settings to verify clipboard, provider-detail, model, and fallback controls.
7. Use Clear saved keys and settings and confirm the warning dialog.

Paste a dedicated revocable reviewer key into the private Dashboard credentials field. Never put it in listing text or source control.

## Distribution

- Free
- Public
- All intended regions
- Deferred publishing enabled for the first review

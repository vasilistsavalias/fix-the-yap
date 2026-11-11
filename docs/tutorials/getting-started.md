# Getting started

1. Install dependencies with `npm install`.
2. Run `npm run build`.
3. Open `chrome://extensions`, enable Developer mode, and load `dist/fix-the-yap`.
4. Open the extension popup and choose a provider.
5. Paste your own provider key and press **Test**. Chrome asks for that provider's optional host permission.
6. Choose a writing mode.
7. Select text on a normal page, right-click, and choose **Fix the Yap!**

The result replaces the exact captured selection. Use the on-page Undo button to restore it. If replacement is unsafe or unavailable, the extension copies the result instead.

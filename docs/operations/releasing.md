# Release process

1. Update `package.json`, `package-lock.json`, `src/manifest.json`, and `CHANGELOG.md` to one version.
2. Run `npm ci` and `npm run check`.
3. Package twice and confirm identical SHA-256 hashes.
4. Inspect the ZIP for source maps, secrets, test harnesses, or unexpected files.
5. Load the exact `dist/fix-the-yap` build and complete the browser matrix in the development guide.
6. Confirm Git contains only the intended release changes.
7. Commit, push `main`, create an annotated `vX.Y.Z` tag, and wait for CI.
8. Create a private GitHub release and attach the exact verified ZIP.
9. Copy the same bytes and checksum to the registered project sidecar.

The package tool sorts paths and fixes ZIP timestamps, so equal source produces equal bytes. Chrome Web Store submission is a separate user-controlled action.

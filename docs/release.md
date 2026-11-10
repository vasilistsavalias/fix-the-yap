# Release process

1. Update the matching version in `package.json`, `src/manifest.json`, the popup badge, and `CHANGELOG.md`.
2. Run `npm ci` and `npm run check`.
3. Load the generated `dist/fix-the-yap` directory and complete the manual browser matrix in `docs/development.md`.
4. Confirm the repository has no secret files or unrelated changes.
5. Commit the release, tag it as `vX.Y.Z`, push the branch and tag, then attach `dist/fix-the-yap-vX.Y.Z.zip` to a private GitHub release.

The package tool sorts files and assigns a fixed ZIP timestamp so equal source produces equal archives.

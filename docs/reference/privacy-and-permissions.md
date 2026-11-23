# Privacy and permissions

## Data flow

Only text selected through the context-menu action is processed. It travels over HTTPS from the extension service worker directly to configured providers. The developer has no backend and cannot access keys, selections, results, pages, or settings.

## Key storage

Provider keys live in Chrome local extension storage, restricted to trusted extension contexts. They are not exposed to page scripts, put in request URLs, logged, or included in packages. Provider model IDs refreshed during connection testing are also stored locally and contain no selected text. **Clear saved keys and settings** removes the local provider keys, model catalogs, and preferences.

Browser-held long-lived keys are still less secure than backend-held secrets. Use dedicated, restricted, or spend-limited keys and revoke any suspected key in the provider console.

## Permissions

- `activeTab`: temporary access after the user invokes the extension.
- `scripting`: inject the page action only for that explicit invocation.
- `contextMenus`: expose the Fix the Yap action.
- `storage`: store local keys and preferences.
- `clipboardWrite`: copy a result when requested or when safe replacement fails.
- Optional provider origins: granted separately from the popup for configured providers.

There is no persistent all-sites permission or content script.

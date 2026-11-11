# Security policy

Report security issues through GitHub private vulnerability reporting. Never include real API keys, private text, or account data in an issue.

The extension uses local BYOK storage restricted to trusted extension contexts, optional provider origins, runtime-only page injection, header authentication, plain-text output insertion, bounded fallback, and no backend.

Browser-held keys cannot have server-grade secrecy. Users should create dedicated restricted or spend-limited keys, rotate them periodically, revoke suspected keys in the provider console, and use **Clear saved keys and settings** to remove local copies.

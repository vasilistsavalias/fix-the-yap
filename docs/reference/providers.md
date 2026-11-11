# Providers

| Provider | API family | Default enabled model order | Key console |
| --- | --- | --- | --- |
| Gemini | Gemini generateContent | `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.8-flash`, `gemini-3.7-flash` | Google AI Studio |
| OpenAI | OpenAI-compatible chat completions | `gpt-5-mini`, `gpt-4.1-mini` | OpenAI Platform |
| Groq | OpenAI-compatible chat completions | `llama-3.3-70b-versatile`, `openai/gpt-oss-20b` | Groq Console |
| OpenRouter | OpenAI-compatible chat completions | `google/gemini-2.5-flash`, `openai/gpt-4.1-mini` | OpenRouter |
| xAI | OpenAI-compatible chat completions | `grok-4.7`, `grok-4.1-fast` | xAI Console |

Provider model catalogs change. The ordered model list is editable under Advanced settings. A model may fall through after timeout, unavailable or not-found, rate-limit, or provider-server failure. Authentication and malformed requests stop model retries. Provider fallback is off by default and follows only the providers the user adds.

Gemini also offers `gemini-3.6-flash` and `gemini-3.5-flash` as selectable recommendations. The low-latency Flash-Lite models are tried first by default; larger Flash models remain fallbacks. Legacy saved custom model choices remain visible instead of being silently discarded.

The first valid response stops routing. The extension never fans out a successful request and applies one result once.

Provider prices, quotas, retention, and terms belong to the provider. The extension does not promise a free tier or a permanent model ID.

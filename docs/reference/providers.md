# Providers

| Provider | API family | Default enabled model order | Key console |
| --- | --- | --- | --- |
| Gemini | Gemini generateContent | `gemini-4-hydrogen`, `gemini-3.5-flash-lite`, `gemini-3.8-flash` | Google AI Studio |
| OpenAI | OpenAI-compatible chat completions | `gpt-5-mini`, `gpt-4.1-mini` | OpenAI Platform |
| Groq | OpenAI-compatible chat completions | `llama-3.3-70b-versatile`, `openai/gpt-oss-20b` | Groq Console |
| OpenRouter | OpenAI-compatible chat completions | `google/gemini-2.5-flash`, `openai/gpt-4.1-mini` | OpenRouter |
| xAI | OpenAI-compatible chat completions | `grok-4.7`, `grok-4.1-fast` | xAI Console |

Provider model catalogs change. Testing a configured provider refreshes compatible model IDs directly from that provider and stores only that catalog metadata locally. The ordered model list remains editable under Advanced settings, including an exact model-ID field. A model may fall through after timeout, unavailable or not-found, rate-limit, or provider-server failure. Authentication and malformed requests stop model retries. Provider fallback is off by default and follows only the providers the user adds.

Gemini also offers `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-argon`, `gemini-3.1-flash-lite`, and `gemini-3.5-flash` as selectable recommendations. Hydrogen is tried first by default, followed by cost-conscious stable fallbacks. Legacy saved custom model choices remain visible instead of being silently discarded.

The first valid response stops routing. The extension never fans out a successful request and applies one result once.

Provider prices, quotas, retention, and terms belong to the provider. The extension does not promise a free tier or a permanent model ID.

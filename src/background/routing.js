import { PROVIDERS, normalizeSettings, providerRoute } from "../shared/core.js";
import { ProviderError, generateWithProvider } from "./providers.js";

export async function routeRevision({ text, settings: inputSettings, providerKeys = {}, fetchImpl = fetch, timeoutMs = 30000, onAttempt }) {
  const settings = normalizeSettings(inputSettings);
  const failures = [];
  for (const providerId of providerRoute(settings)) {
    const apiKey = providerKeys[providerId] || "";
    if (!apiKey.trim()) { failures.push(`${PROVIDERS[providerId].label}: no key configured`); continue; }
    const models = settings.providerModels[providerId];
    for (let index = 0; index < models.length; index += 1) {
      const model = models[index];
      onAttempt?.({ providerId, model, attempt: failures.length + 1 });
      try {
        const result = await generateWithProvider({ providerId, apiKey, model, text, settings, fetchImpl, timeoutMs });
        return { text: result, providerUsed: providerId, modelUsed: model };
      } catch (error) {
        const normalized = error instanceof ProviderError ? error : new ProviderError(error?.message || "Provider request failed.");
        failures.push(`${PROVIDERS[providerId].label} / ${model}: ${normalized.message}`);
        if (!normalized.retryModel || index === models.length - 1) break;
      }
    }
  }
  throw new Error(failures.at(-1)?.split(": ").slice(1).join(": ") || "No configured provider could process this selection.");
}

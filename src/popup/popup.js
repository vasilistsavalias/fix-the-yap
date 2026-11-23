import { DEFAULT_SETTINGS, PROVIDERS, migrateStorage, normalizeModelId, normalizeSettings } from "../shared/core.js";

const $ = (selector) => document.querySelector(selector);
const providerSelect = $("#primary-provider");
const keyInput = $("#provider-key");
const customPrompt = $("#custom-prompt");
let providerKeys = {};
let providerStatus = {};
let modelCatalogs = {};
let settings = normalizeSettings(DEFAULT_SETTINGS);
let activeModelProvider = settings.primaryProvider;
let saveTimer;
let tourSlide = 0;

function provider() { return PROVIDERS[providerSelect.value]; }

function normalizeCatalogs(value = {}) {
  return Object.fromEntries(Object.keys(PROVIDERS).map((id) => [id, [...new Set((Array.isArray(value[id]) ? value[id] : []).map(normalizeModelId).filter(Boolean))].slice(0, 40)]));
}

function currentSettings() {
  return normalizeSettings({
    ...settings,
    mode: $("input[name=mode]:checked")?.value,
    customPrompt: customPrompt.value,
    autoReplace: $("#auto-replace").checked,
    autoCopy: $("#auto-copy").checked,
    showProviderDetails: $("#show-provider-details").checked,
    primaryProvider: providerSelect.value,
    fallbackEnabled: $("#fallback-enabled").checked
  });
}

function setStatus(message, tone = "") {
  const status = $("#api-status");
  status.hidden = !message; status.textContent = message; status.className = `status-pill ${tone}`;
}

function setExpanded(button, panel, expanded) {
  button.setAttribute("aria-expanded", String(expanded));
  panel.classList.toggle("collapsed", !expanded);
  panel.setAttribute("aria-hidden", String(!expanded));
  panel.inert = !expanded;
}

function showCustom() { $("#custom-wrap").classList.toggle("visible", $("input[name=mode]:checked")?.value === "custom"); }
function updateModes() { document.querySelectorAll(".mode-card").forEach((card) => card.classList.toggle("active", card.querySelector("input").checked)); showCustom(); }

function renderProvider() {
  const meta = provider();
  $("#provider-tier").textContent = meta.tier;
  $("#provider-capability").textContent = meta.capability;
  $("#key-label").textContent = `${meta.label} API key`;
  keyInput.placeholder = `Paste your ${meta.label} key…`;
  keyInput.value = providerKeys[providerSelect.value] || "";
  $("#test-provider").textContent = `Test ${meta.label}`;
  $("#guide-toggle").childNodes[0].textContent = `How to get a ${meta.label} API key `;
  $("#guide-link").href = meta.guideUrl;
  $("#guide-link").textContent = `Open ${meta.guideLabel} ↗`;
  const status = providerStatus[providerSelect.value];
  setStatus(status?.message || "", status?.tone || "");
  renderFallbacks();
  renderModelPicker();
}

function renderModelPicker() {
  const tabs = $("#model-provider-tabs");
  tabs.replaceChildren();
  for (const [id, meta] of Object.entries(PROVIDERS)) {
    const tab = document.createElement("button");
    tab.type = "button"; tab.className = "model-tab"; tab.dataset.provider = id;
    tab.setAttribute("role", "tab"); tab.setAttribute("aria-selected", String(id === activeModelProvider));
    tab.textContent = meta.label; tabs.append(tab);
  }

  const selected = settings.providerModels[activeModelProvider];
  const discovered = modelCatalogs[activeModelProvider] || [];
  const models = [...new Set([...PROVIDERS[activeModelProvider].models, ...discovered, ...selected])];
  const options = $("#model-options"); options.replaceChildren();
  for (const model of models) {
    const checked = selected.includes(model);
    const row = document.createElement("div"); row.className = `model-option${checked ? " selected" : ""}`; row.dataset.model = model;
    const label = document.createElement("label");
    const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = checked; checkbox.dataset.model = model;
    const source = PROVIDERS[activeModelProvider].models.includes(model) ? "Tested" : discovered.includes(model) ? "Provider catalog" : "Custom";
    const copy = document.createElement("span");
    const name = document.createElement("b"); name.textContent = model;
    const detail = document.createElement("small"); detail.textContent = source;
    copy.append(name, detail);
    label.append(checkbox, copy); row.append(label);
    if (checked) {
      const index = selected.indexOf(model); const actions = document.createElement("span"); actions.className = "model-actions";
      for (const [action, text, name] of [["up", "↑", "Move up"], ["down", "↓", "Move down"]]) {
        const button = document.createElement("button"); button.type = "button"; button.dataset.action = action; button.textContent = text; button.setAttribute("aria-label", `${name} ${model}`); button.disabled = action === "up" ? index === 0 : index === selected.length - 1; actions.append(button);
      }
      row.append(actions);
    }
    options.append(row);
  }
  $("#custom-model").placeholder = `Add exact ${PROVIDERS[activeModelProvider].label} model ID`;
}

function renderFallbacks() {
  const list = $("#fallback-list"); list.replaceChildren();
  settings.fallbackProviders.forEach((id, index) => {
    const item = document.createElement("div"); item.className = "fallback-item"; item.dataset.provider = id;
    const label = document.createElement("span"); label.innerHTML = `<b>${PROVIDERS[id].label}</b><small>${settings.providerModels[id].length} model${settings.providerModels[id].length === 1 ? "" : "s"} selected</small>`;
    const actions = document.createElement("span"); actions.className = "fallback-actions";
    for (const [action, text, name] of [["up", "↑", "Move up"], ["down", "↓", "Move down"], ["remove", "×", "Remove"]]) {
      const button = document.createElement("button"); button.type = "button"; button.dataset.action = action; button.textContent = text; button.setAttribute("aria-label", `${name} ${PROVIDERS[id].label}`); button.disabled = action === "up" ? index === 0 : action === "down" ? index === settings.fallbackProviders.length - 1 : false; actions.append(button);
    }
    item.append(label, actions); list.append(item);
  });
  const select = $("#fallback-provider"); select.replaceChildren();
  Object.entries(PROVIDERS).filter(([id]) => id !== settings.primaryProvider && !settings.fallbackProviders.includes(id)).forEach(([id, meta]) => select.add(new Option(meta.label, id)));
  $("#add-fallback").disabled = !select.options.length;
}

function queueSave() {
  clearTimeout(saveTimer); $("#save-state").textContent = "Saving…";
  saveTimer = setTimeout(async () => {
    settings = currentSettings(); providerKeys[settings.primaryProvider] = keyInput.value.trim();
    await chrome.storage.local.set({ providerKeys, providerStatus, settings });
    await chrome.storage.local.remove("apiKey");
    $("#save-state").textContent = "All changes saved ✓";
  }, 180);
}

function setTourSlide(next) {
  tourSlide = Math.max(0, Math.min(3, next));
  document.querySelectorAll(".tour-slide").forEach((slide, index) => { const active = index === tourSlide; slide.hidden = !active; slide.classList.toggle("active", active); });
  document.querySelectorAll(".tour-dot").forEach((dot, index) => { dot.classList.toggle("active", index === tourSlide); dot.setAttribute("aria-current", index === tourSlide ? "step" : "false"); });
  $("#tour-prev").hidden = tourSlide === 0;
  $("#tour-next").textContent = tourSlide === 3 ? "Got it" : "Next →";
}

function buildTourDots() {
  const dots = $("#tour-dots"); dots.replaceChildren();
  for (let index = 0; index < 4; index += 1) {
    const dot = document.createElement("button"); dot.type = "button"; dot.className = "tour-dot"; dot.dataset.slide = String(index); dot.setAttribute("aria-label", `Show tour step ${index + 1}`); dots.append(dot);
  }
  setTourSlide(0);
}

async function load() {
  const manifest = chrome.runtime.getManifest(); $("#version-tag").textContent = `v${manifest.version}`;
  const stored = await chrome.storage.local.get(["apiKey", "providerKeys", "providerStatus", "modelCatalogs", "settings", "tourSeenVersion"]);
  const migrated = migrateStorage(stored);
  providerKeys = migrated.providerKeys; providerStatus = migrated.providerStatus; modelCatalogs = normalizeCatalogs(stored.modelCatalogs); settings = migrated.settings; activeModelProvider = settings.primaryProvider;
  Object.entries(PROVIDERS).forEach(([id, meta]) => providerSelect.add(new Option(meta.label, id)));
  providerSelect.value = settings.primaryProvider;
  $(`input[name=mode][value="${settings.mode}"]`).checked = true; customPrompt.value = settings.customPrompt;
  $("#auto-replace").checked = settings.autoReplace; $("#auto-copy").checked = settings.autoCopy; $("#show-provider-details").checked = settings.showProviderDetails; $("#fallback-enabled").checked = settings.fallbackEnabled;
  updateModes(); buildTourDots(); renderProvider();
  if (migrated.needsSave) {
    await chrome.storage.local.set({ providerKeys, settings });
    await chrome.storage.local.remove("apiKey");
  }
  if (stored.tourSeenVersion !== manifest.version) setTimeout(() => $("#tour-dialog").showModal(), 120);
}

providerSelect.addEventListener("change", () => {
  const previous = settings.primaryProvider;
  providerKeys[previous] = keyInput.value.trim();
  settings.primaryProvider = providerSelect.value; activeModelProvider = settings.primaryProvider;
  settings.fallbackProviders = settings.fallbackProviders.filter((id) => id !== settings.primaryProvider);
  renderProvider(); queueSave();
});

keyInput.addEventListener("input", () => { providerStatus[providerSelect.value] = { message: "Saved locally — not tested", tone: "" }; setStatus("Saved locally — not tested"); queueSave(); });
$("#toggle-key").addEventListener("click", () => { const show = keyInput.type === "password"; keyInput.type = show ? "text" : "password"; $("#toggle-key").textContent = show ? "🙈" : "👁️"; $("#toggle-key").setAttribute("aria-label", `${show ? "Hide" : "Show"} API key`); });

$("#test-provider").addEventListener("click", async () => {
  const id = providerSelect.value; const key = keyInput.value.trim(); const button = $("#test-provider");
  if (!key) { setStatus("Add a key first.", "bad"); return; }
  button.disabled = true; button.textContent = "Testing…"; setStatus("Checking the provider…", "checking");
  try {
    if (!await chrome.permissions.request({ origins: [PROVIDERS[id].origin] })) throw new Error(`${PROVIDERS[id].label} access was not allowed.`);
    settings = currentSettings(); const result = await chrome.runtime.sendMessage({ type: "FTY_TEST_PROVIDER", providerId: id, apiKey: key, settings });
    if (!result?.ok) throw new Error(result?.error || "Connection test failed.");
    providerKeys[id] = key; modelCatalogs[id] = normalizeCatalogs({ [id]: result.models })[id];
    const catalogMessage = modelCatalogs[id].length ? `Connected · ${modelCatalogs[id].length} compatible models found` : "Connected · using tested models";
    providerStatus[id] = { message: catalogMessage, tone: "good" };
    await chrome.storage.local.set({ providerKeys, providerStatus, modelCatalogs, settings }); setStatus(catalogMessage, "good"); renderModelPicker();
  } catch (error) { providerStatus[id] = { message: error.message, tone: "bad" }; setStatus(error.message, "bad"); }
  finally { button.disabled = false; button.textContent = `Test ${PROVIDERS[id].label}`; }
});

document.addEventListener("input", (event) => { if (event.target.matches("input[name=mode], #custom-prompt, #auto-replace, #auto-copy, #show-provider-details, #fallback-enabled")) { updateModes(); queueSave(); } });
$("#guide-toggle").addEventListener("click", () => setExpanded($("#guide-toggle"), $("#guide-content"), $("#guide-toggle").getAttribute("aria-expanded") !== "true"));
$("#advanced-toggle").addEventListener("click", () => setExpanded($("#advanced-toggle"), $("#advanced-content"), $("#advanced-toggle").getAttribute("aria-expanded") !== "true"));

$("#model-provider-tabs").addEventListener("click", (event) => { const tab = event.target.closest(".model-tab"); if (!tab) return; activeModelProvider = tab.dataset.provider; renderModelPicker(); });
$("#model-options").addEventListener("change", (event) => {
  const checkbox = event.target.closest("input[type=checkbox]"); if (!checkbox) return;
  const selected = settings.providerModels[activeModelProvider]; const model = checkbox.dataset.model;
  if (checkbox.checked && selected.length >= 8) { checkbox.checked = false; $("#save-state").textContent = "A provider can use up to eight models."; return; }
  if (checkbox.checked && !selected.includes(model)) selected.push(model);
  if (!checkbox.checked) {
    if (selected.length === 1) { checkbox.checked = true; $("#save-state").textContent = "Keep at least one model selected."; return; }
    selected.splice(selected.indexOf(model), 1);
  }
  renderModelPicker(); renderFallbacks(); queueSave();
});
$("#model-options").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]"); const row = event.target.closest(".model-option"); if (!button || !row) return;
  const selected = settings.providerModels[activeModelProvider]; const index = selected.indexOf(row.dataset.model);
  if (button.dataset.action === "up" && index > 0) [selected[index - 1], selected[index]] = [selected[index], selected[index - 1]];
  if (button.dataset.action === "down" && index < selected.length - 1) [selected[index + 1], selected[index]] = [selected[index], selected[index + 1]];
  renderModelPicker(); renderFallbacks(); queueSave();
});

$("#add-model").addEventListener("click", () => {
  const input = $("#custom-model"); const model = normalizeModelId(input.value);
  if (!model) { $("#save-state").textContent = "Enter a valid model ID."; return; }
  const selected = settings.providerModels[activeModelProvider];
  if (!selected.includes(model) && selected.length >= 8) { $("#save-state").textContent = "A provider can use up to eight models."; return; }
  if (!selected.includes(model)) selected.push(model);
  input.value = ""; renderModelPicker(); renderFallbacks(); queueSave();
});

$("#add-fallback").addEventListener("click", () => { const id = $("#fallback-provider").value; if (id) { settings.fallbackProviders.push(id); renderFallbacks(); queueSave(); } });
$("#fallback-list").addEventListener("click", (event) => {
  const button = event.target.closest("button"); const item = event.target.closest(".fallback-item"); if (!button || !item) return;
  const index = settings.fallbackProviders.indexOf(item.dataset.provider);
  if (button.dataset.action === "remove") settings.fallbackProviders.splice(index, 1);
  if (button.dataset.action === "up" && index > 0) [settings.fallbackProviders[index - 1], settings.fallbackProviders[index]] = [settings.fallbackProviders[index], settings.fallbackProviders[index - 1]];
  if (button.dataset.action === "down" && index < settings.fallbackProviders.length - 1) [settings.fallbackProviders[index + 1], settings.fallbackProviders[index]] = [settings.fallbackProviders[index], settings.fallbackProviders[index + 1]];
  renderFallbacks(); queueSave();
});

$("#clear-data").addEventListener("click", () => $("#confirm-dialog").showModal());
$("#confirm-clear").addEventListener("click", async () => {
  await chrome.storage.local.clear();
  providerKeys = {}; providerStatus = {}; modelCatalogs = normalizeCatalogs(); settings = normalizeSettings(DEFAULT_SETTINGS); activeModelProvider = settings.primaryProvider;
  providerSelect.value = settings.primaryProvider; $(`input[name=mode][value="${settings.mode}"]`).checked = true; customPrompt.value = "";
  $("#auto-replace").checked = true; $("#auto-copy").checked = false; $("#show-provider-details").checked = false; $("#fallback-enabled").checked = false;
  updateModes(); renderProvider(); $("#save-state").textContent = "All saved keys and settings cleared.";
});

$("#tour").addEventListener("click", () => { setTourSlide(0); $("#tour-dialog").showModal(); });
$("#tour-prev").addEventListener("click", () => setTourSlide(tourSlide - 1));
$("#tour-next").addEventListener("click", () => { if (tourSlide < 3) setTourSlide(tourSlide + 1); else $("#tour-dialog").close(); });
$("#tour-dots").addEventListener("click", (event) => { const dot = event.target.closest(".tour-dot"); if (dot) setTourSlide(Number(dot.dataset.slide)); });
$("#tour-dialog").addEventListener("close", async () => { await chrome.storage.local.set({ tourSeenVersion: chrome.runtime.getManifest().version }); });
$("#whats-new").addEventListener("click", () => $("#release-dialog").showModal());

void load();

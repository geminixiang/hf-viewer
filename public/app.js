const API_URL = "/api/models";

const state = {
  models: [], filtered: [], filter: "all", query: "", sort: "trending", loading: false,
  capabilities: { hasApi: false, toolCalling: false, structuredOutput: false, openAccess: false, provider: "all" }
};
const els = {
  models: document.querySelector("#models"), filters: document.querySelector("#filters"),
  search: document.querySelector("#search"), sort: document.querySelector("#sort"),
  count: document.querySelector("#result-count"), refresh: document.querySelector("#refresh"),
  retry: document.querySelector("#retry"), error: document.querySelector("#error"),
  errorMessage: document.querySelector("#error-message"), refreshed: document.querySelector("#refreshed"),
  skeleton: document.querySelector("#skeleton-template"), summary: document.querySelector("#dataset-summary"),
  dialog: document.querySelector("#model-dialog"), dialogContent: document.querySelector("#dialog-content"),
  hasApi: document.querySelector("#has-api"), toolCalling: document.querySelector("#tool-calling"),
  structuredOutput: document.querySelector("#structured-output"), openAccess: document.querySelector("#open-access"),
  providerFilter: document.querySelector("#provider-filter"), clearFilters: document.querySelector("#clear-filters")
};

const taskLabels = {
  "text-generation": "Text generation", "image-text-to-text": "Vision + language",
  "audio-text-to-text": "Speech to text", "text-to-image": "Text to image",
  "image-to-video": "Image to video", "text-to-video": "Text to video",
  "video-text-to-text": "Video understanding"
};
const providerColors = ["#20201d", "#e65c35", "#526aa1", "#6b8e5a", "#8b5e83"];
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const number = new Intl.NumberFormat("en");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
}
function formatParams(value) { return value ? `${compact.format(value)} params` : "Size unknown"; }
function formatPrice(value) { return Number.isFinite(value) ? (value === 0 ? "Free" : `$${value.toFixed(value < 1 ? 3 : 2)}`) : "—"; }
function formatSpeed(value) { return Number.isFinite(value) ? `${Math.round(value)} tok/s` : "—"; }
function displayTask(value) { return taskLabels[value] || (value || "Unclassified").replaceAll("-", " "); }
function timeAgo(dateValue) {
  const seconds = Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000);
  if (!Number.isFinite(seconds)) return "Unknown";
  const units = [[31536000,"y"],[2592000,"mo"],[86400,"d"],[3600,"h"],[60,"m"]];
  for (const [size, label] of units) if (Math.abs(seconds) >= size) return `${Math.floor(seconds / size)}${label} ago`;
  return "just now";
}
function fullDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
function initials(name = "?") { return name.split(/[\s_-]+/).map(x => x[0]).join("").slice(0, 2); }
function modelProviders(model) { return model.availableInferenceProviders || []; }
function hasFeature(model, feature) { return modelProviders(model).some(p => p.features?.[feature]); }
function fastestSpeed(model) { return Math.max(...modelProviders(model).map(p => p.tokensPerSecond).filter(Number.isFinite), -Infinity); }
function cheapestPrice(model) { return Math.min(...modelProviders(model).map(p => p.pricingOutput).filter(Number.isFinite), Infinity); }
function avatar(model, large = false) {
  const a = model.authorData || {};
  if (a.avatarUrl) {
    const src = a.avatarUrl.startsWith("/") ? `https://huggingface.co${a.avatarUrl}` : a.avatarUrl;
    return `<img class="avatar${large ? " avatar-large" : ""}" src="${escapeHTML(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`;
  }
  const hue = [...(model.author || "hf")].reduce((n,c) => n + c.charCodeAt(0), 0) % 360;
  return `<span class="avatar avatar-fallback${large ? " avatar-large" : ""}" style="background:hsl(${hue} 38% 42%)">${escapeHTML(initials(model.author))}</span>`;
}
function providers(items = []) {
  return items.slice(0, 4).map((p, i) => `<span class="provider" style="background:${providerColors[i % providerColors.length]}" title="${escapeHTML(p.provider)}">${escapeHTML(initials(p.provider))}</span>`).join("") + (items.length > 4 ? `<span class="provider provider-more">+${items.length - 4}</span>` : "");
}
function signalBadges(model) {
  const result = [];
  if (hasFeature(model, "toolCalling")) result.push('<span class="signal">TOOLS</span>');
  if (hasFeature(model, "structuredOutput")) result.push('<span class="signal">JSON</span>');
  const speed = fastestSpeed(model); if (Number.isFinite(speed)) result.push(`<span class="signal">${formatSpeed(speed)}</span>`);
  const price = cheapestPrice(model); if (Number.isFinite(price)) result.push(`<span class="signal">${formatPrice(price)} OUT</span>`);
  return result.join("");
}
function card(model, index) {
  const shortName = model.id?.includes("/") ? model.id.split("/").slice(1).join("/") : model.id;
  const authorName = model.authorData?.fullname || model.author || "Unknown author";
  return `<article class="model-card" data-index="${index}" tabindex="0" role="button" aria-label="View details for ${escapeHTML(model.id)}">
    <div class="card-top">
      <div class="author">${avatar(model)}<span>${escapeHTML(authorName)}</span></div>
      <div class="badges">${model.gated ? '<span class="badge gated">GATED</span>' : ''}${modelProviders(model).length ? `<span class="badge">${modelProviders(model).length} API${modelProviders(model).length === 1 ? "" : "S"}</span>` : ''}</div>
    </div>
    <h2 class="model-name">${escapeHTML(shortName)}</h2>
    <p class="model-task">${escapeHTML(displayTask(model.pipeline_tag))} · ${escapeHTML(formatParams(model.numParameters))}</p>
    <div class="card-signals">${signalBadges(model)}</div>
    <div class="card-bottom">
      <div class="stats">
        <span class="stat" title="Downloads"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>${compact.format(model.downloads || 0)}</span>
        <span class="stat" title="Likes"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>${compact.format(model.likes || 0)}</span>
        <span class="stat" title="Last modified">${timeAgo(model.lastModified)}</span>
      </div>
      <div class="providers" aria-label="Inference providers">${providers(modelProviders(model))}</div>
    </div>
  </article>`;
}
function providerRows(model) {
  const rows = [...modelProviders(model)].sort((a, b) => (b.isFastestThroughput - a.isFastestThroughput) || (a.isCheapestPricingOutput - b.isCheapestPricingOutput) || ((b.tokensPerSecond || 0) - (a.tokensPerSecond || 0)));
  if (!rows.length) return '<div class="no-provider"><strong>No hosted inference listed</strong><p>This model may still be downloadable and runnable locally.</p></div>';
  return `<div class="provider-table-wrap"><table class="provider-table"><thead><tr><th>Provider</th><th>Status</th><th>Speed</th><th>Output price</th><th>LLM capabilities</th></tr></thead><tbody>${rows.map(p => `<tr>
    <td><strong>${escapeHTML(p.provider)}</strong><small>${escapeHTML(p.providerId || "")}</small><div class="row-flags">${p.isFastestThroughput ? '<span>FASTEST</span>' : ''}${p.isCheapestPricingOutput ? '<span>CHEAPEST</span>' : ''}${p.isModelAuthor ? '<span>AUTHOR</span>' : ''}</div></td>
    <td><span class="status-dot ${p.modelStatus === "live" && p.providerStatus === "live" ? "live" : ""}"></span>${escapeHTML(p.modelStatus || p.providerStatus || "unknown")}</td>
    <td>${formatSpeed(p.tokensPerSecond)}</td><td>${formatPrice(p.pricingOutput)}${Number.isFinite(p.pricingOutput) ? '<small> / 1M tokens</small>' : ''}</td>
    <td><div class="feature-list"><span class="${p.features?.toolCalling ? "yes" : "no"}">${p.features?.toolCalling ? "✓" : "—"} Tools</span><span class="${p.features?.structuredOutput ? "yes" : "no"}">${p.features?.structuredOutput ? "✓" : "—"} JSON</span><span>${escapeHTML(p.task || "Unknown task")}</span></div></td>
  </tr>`).join("")}</tbody></table></div>`;
}
function preview(model) {
  const url = model.widgetOutputUrls?.[0];
  if (!url || !/\.(png|jpe?g|webp|gif)(\?|$)/i.test(url)) return "";
  return `<figure class="model-preview"><img src="${escapeHTML(url)}" alt="Example output from ${escapeHTML(model.id)}" loading="lazy" referrerpolicy="no-referrer" /><figcaption>Example model output</figcaption></figure>`;
}
function openDetails(model) {
  const a = model.authorData || {};
  const authorLabels = [a.type, a.plan, a.isPro ? "Pro" : "", a.isHf ? "Hugging Face" : ""].filter(Boolean);
  els.dialogContent.innerHTML = `<div class="dialog-head"><button class="dialog-close" type="button" aria-label="Close details">×</button>
    <div class="detail-author">${avatar(model, true)}<div><span>${escapeHTML(a.fullname || model.author || "Unknown author")}</span><small>@${escapeHTML(a.name || model.author || "unknown")} · ${compact.format(a.followerCount || 0)} followers${authorLabels.length ? ` · ${escapeHTML(authorLabels.join(" / "))}` : ""}</small></div></div>
    <p class="detail-eyebrow">${escapeHTML(displayTask(model.pipeline_tag))}</p><h2 id="dialog-title">${escapeHTML(model.id)}</h2>
    <div class="detail-actions"><a href="https://huggingface.co/${encodeURI(model.id)}" target="_blank" rel="noreferrer">OPEN ON HUGGING FACE ↗</a>${model.gated ? '<span class="badge gated">GATED ACCESS</span>' : '<span class="badge open">OPEN ACCESS</span>'}</div>
  </div>
  <div class="detail-metrics">
    <div><span>DOWNLOADS</span><strong>${number.format(model.downloads || 0)}</strong></div><div><span>LIKES</span><strong>${number.format(model.likes || 0)}</strong></div>
    <div><span>PARAMETERS</span><strong>${model.numParameters ? compact.format(model.numParameters) : "Unknown"}</strong></div><div><span>UPDATED</span><strong>${escapeHTML(fullDate(model.lastModified))}</strong></div>
    <div><span>REPOSITORY</span><strong>${escapeHTML(model.repoType || "model")}</strong></div><div><span>HOSTED APIS</span><strong>${modelProviders(model).length}</strong></div>
  </div>
  ${preview(model)}
  <section class="provider-section"><div class="section-heading"><div><p>HOSTED INFERENCE</p><h3>Provider comparison</h3></div><span>Prices are provider-reported output prices per 1M tokens when available.</span></div>${providerRows(model)}</section>`;
  els.dialogContent.querySelector(".dialog-close").addEventListener("click", () => els.dialog.close());
  els.dialog.showModal();
}
function showSkeletons() {
  els.models.replaceChildren(...Array.from({ length: 9 }, () => els.skeleton.content.cloneNode(true)));
  els.count.textContent = "LOADING LIVE MODELS...";
}
function buildFilters() {
  const tasks = [...new Set(state.models.map(m => m.pipeline_tag).filter(Boolean))];
  els.filters.innerHTML = `<button class="filter ${state.filter === "all" ? "active" : ""}" data-filter="all">ALL</button>` + tasks.map(task => `<button class="filter ${state.filter === task ? "active" : ""}" data-filter="${escapeHTML(task)}">${escapeHTML(displayTask(task))}</button>`).join("");
  const providers = [...new Set(state.models.flatMap(model => modelProviders(model).map(p => p.provider)).filter(Boolean))].sort();
  els.providerFilter.innerHTML = '<option value="all">Any provider</option>' + providers.map(p => `<option value="${escapeHTML(p)}">${escapeHTML(p)}</option>`).join("");
  els.providerFilter.value = state.capabilities.provider;
}
function renderSummary() {
  const providers = state.models.flatMap(modelProviders);
  const llms = state.models.filter(m => m.pipeline_tag === "text-generation" || m.pipeline_tag === "image-text-to-text");
  const live = providers.filter(p => p.modelStatus === "live" && p.providerStatus === "live").length;
  const tools = state.models.filter(m => hasFeature(m, "toolCalling")).length;
  const structured = state.models.filter(m => hasFeature(m, "structuredOutput")).length;
  els.summary.innerHTML = `<div><strong>${state.models.length}</strong><span>MODELS IN FEED</span></div><div><strong>${llms.length}</strong><span>LLM / VLM</span></div><div><strong>${providers.length}</strong><span>PROVIDER ROUTES</span></div><div><strong>${live}</strong><span>LIVE ROUTES</span></div><div><strong>${tools}</strong><span>TOOL-CALLING MODELS</span></div><div><strong>${structured}</strong><span>STRUCTURED OUTPUT</span></div>`;
}
function applyFilters() {
  const q = state.query.trim().toLowerCase();
  const c = state.capabilities;
  let list = state.models.filter(m => {
    const ps = modelProviders(m);
    return (state.filter === "all" || m.pipeline_tag === state.filter) &&
      (!q || [m.id, m.author, m.authorData?.fullname, m.pipeline_tag, ...ps.map(p => p.provider)].some(v => v?.toLowerCase().includes(q))) &&
      (!c.hasApi || ps.length) && (!c.toolCalling || hasFeature(m, "toolCalling")) &&
      (!c.structuredOutput || hasFeature(m, "structuredOutput")) && (!c.openAccess || !m.gated) &&
      (c.provider === "all" || ps.some(p => p.provider === c.provider));
  });
  list = [...list].sort((a, b) => {
    if (state.sort === "downloads") return (b.downloads || 0) - (a.downloads || 0);
    if (state.sort === "likes") return (b.likes || 0) - (a.likes || 0);
    if (state.sort === "parameters") return (b.numParameters || 0) - (a.numParameters || 0);
    if (state.sort === "recent") return new Date(b.lastModified) - new Date(a.lastModified);
    if (state.sort === "fastest") return fastestSpeed(b) - fastestSpeed(a);
    if (state.sort === "cheapest") return cheapestPrice(a) - cheapestPrice(b);
    if (state.sort === "followers") return (b.authorData?.followerCount || 0) - (a.authorData?.followerCount || 0);
    return ((b.likes || 0) * 120 + Math.log10((b.downloads || 0) + 1) * 1000) - ((a.likes || 0) * 120 + Math.log10((a.downloads || 0) + 1) * 1000);
  });
  state.filtered = list; render();
}
function render() {
  els.count.textContent = `${state.filtered.length} OF ${state.models.length} LIVE MODELS`;
  els.models.innerHTML = state.filtered.length ? state.filtered.map((model, index) => card(model, index)).join("") : `<div class="empty"><strong>No models found.</strong>Try another query or clear the active filters.</div>`;
}
async function loadModels() {
  if (state.loading) return;
  state.loading = true; els.error.hidden = true; showSkeletons();
  try {
    const response = await fetch(API_URL, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) throw new Error(`Hugging Face returned HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.models)) throw new Error("The API response did not contain a model list.");
    state.models = data.models; buildFilters(); renderSummary(); applyFilters();
    els.refreshed.textContent = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
  } catch (error) {
    els.models.innerHTML = ""; els.count.textContent = "LIVE DATA UNAVAILABLE";
    els.errorMessage.textContent = error.message; els.error.hidden = false;
  } finally { state.loading = false; }
}

els.search.addEventListener("input", e => { state.query = e.target.value; applyFilters(); });
els.sort.addEventListener("change", e => { state.sort = e.target.value; applyFilters(); });
els.filters.addEventListener("click", e => { const btn = e.target.closest("[data-filter]"); if (!btn) return; state.filter = btn.dataset.filter; buildFilters(); applyFilters(); });
els.models.addEventListener("click", e => { const card = e.target.closest("[data-index]"); if (card) openDetails(state.filtered[Number(card.dataset.index)]); });
els.models.addEventListener("keydown", e => { const card = e.target.closest("[data-index]"); if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDetails(state.filtered[Number(card.dataset.index)]); } });
els.dialog.addEventListener("click", e => { if (e.target === els.dialog) els.dialog.close(); });
els.refresh.addEventListener("click", loadModels); els.retry.addEventListener("click", loadModels);
[[els.hasApi,"hasApi"],[els.toolCalling,"toolCalling"],[els.structuredOutput,"structuredOutput"],[els.openAccess,"openAccess"]].forEach(([el,key]) => el.addEventListener("change", () => { state.capabilities[key] = el.checked; applyFilters(); }));
els.providerFilter.addEventListener("change", e => { state.capabilities.provider = e.target.value; applyFilters(); });
els.clearFilters.addEventListener("click", () => { state.capabilities = { hasApi:false, toolCalling:false, structuredOutput:false, openAccess:false, provider:"all" }; [els.hasApi,els.toolCalling,els.structuredOutput,els.openAccess].forEach(el => el.checked=false); els.providerFilter.value="all"; state.filter="all"; state.query=""; els.search.value=""; buildFilters(); applyFilters(); });
document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); els.search.focus(); } if (e.key === "Escape" && document.activeElement === els.search) { els.search.value = ""; state.query = ""; applyFilters(); els.search.blur(); } });
loadModels();

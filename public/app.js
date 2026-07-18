const API_URL = "/api/models";

const state = { models: [], filtered: [], filter: "all", query: "", sort: "trending", loading: false };
const els = {
  models: document.querySelector("#models"), filters: document.querySelector("#filters"),
  search: document.querySelector("#search"), sort: document.querySelector("#sort"),
  count: document.querySelector("#result-count"), refresh: document.querySelector("#refresh"),
  retry: document.querySelector("#retry"), error: document.querySelector("#error"),
  errorMessage: document.querySelector("#error-message"), refreshed: document.querySelector("#refreshed"),
  skeleton: document.querySelector("#skeleton-template")
};

const taskLabels = {
  "text-generation": "Text generation", "image-text-to-text": "Vision + language",
  "audio-text-to-text": "Speech to text", "text-to-image": "Text to image",
  "image-to-video": "Image to video", "text-to-video": "Text to video",
  "video-text-to-text": "Video understanding"
};
const providerColors = ["#20201d", "#e65c35", "#526aa1", "#6b8e5a", "#8b5e83"];
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function escapeHTML(value = "") {
  return String(value).replace(/[&<>'"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]));
}
function formatParams(value) { return value ? `${compact.format(value)} params` : "Size unknown"; }
function timeAgo(dateValue) {
  const seconds = Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000);
  if (!Number.isFinite(seconds)) return "Unknown";
  const units = [[31536000,"y"],[2592000,"mo"],[86400,"d"],[3600,"h"],[60,"m"]];
  for (const [size, label] of units) if (Math.abs(seconds) >= size) return `${Math.floor(seconds / size)}${label} ago`;
  return "just now";
}
function initials(name = "?") { return name.split(/[\s_-]+/).map(x => x[0]).join("").slice(0, 2); }
function avatar(model) {
  const a = model.authorData || {};
  if (a.avatarUrl) return `<img class="avatar" src="${escapeHTML(a.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`;
  const hue = [...(model.author || "hf")].reduce((n,c) => n + c.charCodeAt(0), 0) % 360;
  return `<span class="avatar avatar-fallback" style="background:hsl(${hue} 38% 42%)">${escapeHTML(initials(model.author))}</span>`;
}
function providers(items = []) {
  return items.slice(0, 4).map((p, i) => `<span class="provider" style="background:${providerColors[i % providerColors.length]}" title="${escapeHTML(p.provider)}">${escapeHTML(initials(p.provider))}</span>`).join("");
}
function card(model) {
  const shortName = model.id?.includes("/") ? model.id.split("/").slice(1).join("/") : model.id;
  const authorName = model.authorData?.fullname || model.author || "Unknown author";
  const task = taskLabels[model.pipeline_tag] || (model.pipeline_tag || "Unclassified").replaceAll("-", " ");
  return `<article class="model-card">
    <div class="card-top">
      <div class="author">${avatar(model)}<span>${escapeHTML(authorName)}</span></div>
      <div class="badges">${model.gated ? '<span class="badge gated">GATED</span>' : ''}${model.availableInferenceProviders?.length ? '<span class="badge">API</span>' : ''}</div>
    </div>
    <a class="model-name" href="https://huggingface.co/${encodeURI(model.id)}" target="_blank" rel="noreferrer">${escapeHTML(shortName)}</a>
    <p class="model-task">${escapeHTML(task)} · ${escapeHTML(formatParams(model.numParameters))}</p>
    <div class="card-bottom">
      <div class="stats">
        <span class="stat" title="Downloads"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14"/></svg>${compact.format(model.downloads || 0)}</span>
        <span class="stat" title="Likes"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>${compact.format(model.likes || 0)}</span>
        <span class="stat" title="Last modified">${timeAgo(model.lastModified)}</span>
      </div>
      <div class="providers" aria-label="Inference providers">${providers(model.availableInferenceProviders)}</div>
    </div>
  </article>`;
}
function showSkeletons() {
  els.models.replaceChildren(...Array.from({ length: 9 }, () => els.skeleton.content.cloneNode(true)));
  els.count.textContent = "LOADING LIVE MODELS...";
}
function buildFilters() {
  const tasks = [...new Set(state.models.map(m => m.pipeline_tag).filter(Boolean))];
  els.filters.innerHTML = `<button class="filter ${state.filter === "all" ? "active" : ""}" data-filter="all">ALL</button>` + tasks.map(task => `<button class="filter ${state.filter === task ? "active" : ""}" data-filter="${escapeHTML(task)}">${escapeHTML(taskLabels[task] || task.replaceAll("-", " "))}</button>`).join("");
}
function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let list = state.models.filter(m => (state.filter === "all" || m.pipeline_tag === state.filter) && (!q || [m.id, m.author, m.authorData?.fullname, m.pipeline_tag].some(v => v?.toLowerCase().includes(q))));
  list = [...list].sort((a, b) => {
    if (state.sort === "downloads") return (b.downloads || 0) - (a.downloads || 0);
    if (state.sort === "likes") return (b.likes || 0) - (a.likes || 0);
    if (state.sort === "parameters") return (b.numParameters || 0) - (a.numParameters || 0);
    if (state.sort === "recent") return new Date(b.lastModified) - new Date(a.lastModified);
    return ((b.likes || 0) * 120 + Math.log10((b.downloads || 0) + 1) * 1000) - ((a.likes || 0) * 120 + Math.log10((a.downloads || 0) + 1) * 1000);
  });
  state.filtered = list;
  render();
}
function render() {
  els.count.textContent = `${state.filtered.length} OF ${state.models.length} LIVE MODELS`;
  els.models.innerHTML = state.filtered.length ? state.filtered.map(card).join("") : `<div class="empty"><strong>No models found.</strong>Try another name or clear the active filter.</div>`;
}
async function loadModels() {
  if (state.loading) return;
  state.loading = true; els.error.hidden = true; showSkeletons();
  try {
    const response = await fetch(API_URL, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) throw new Error(`Hugging Face returned HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.models)) throw new Error("The API response did not contain a model list.");
    state.models = data.models; buildFilters(); applyFilters();
    els.refreshed.textContent = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
  } catch (error) {
    els.models.innerHTML = ""; els.count.textContent = "LIVE DATA UNAVAILABLE";
    els.errorMessage.textContent = error.message; els.error.hidden = false;
  } finally { state.loading = false; }
}

els.search.addEventListener("input", e => { state.query = e.target.value; applyFilters(); });
els.sort.addEventListener("change", e => { state.sort = e.target.value; applyFilters(); });
els.filters.addEventListener("click", e => { const btn = e.target.closest("[data-filter]"); if (!btn) return; state.filter = btn.dataset.filter; buildFilters(); applyFilters(); });
els.refresh.addEventListener("click", loadModels); els.retry.addEventListener("click", loadModels);
document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); els.search.focus(); } if (e.key === "Escape" && document.activeElement === els.search) { els.search.value = ""; state.query = ""; applyFilters(); els.search.blur(); } });
loadModels();

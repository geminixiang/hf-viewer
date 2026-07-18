const UPSTREAM = "https://huggingface.co/models-json";
const CACHE_KEY = "models-json:v2:trending:10-pages";
const PAGE_COUNT = 10;
const FRESH_FOR_MS = 5 * 60 * 1000;
const STALE_FOR_SECONDS = 24 * 60 * 60;

function jsonResponse(data, cacheStatus, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=86400",
      "Access-Control-Allow-Origin": "*",
      "X-HF-Viewer-Cache": cacheStatus
    }
  });
}

async function fetchPage(pageIndex) {
  const url = new URL(UPSTREAM);
  url.searchParams.set("sort", "trending");
  url.searchParams.set("p", String(pageIndex));
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "hf-viewer/2.0" },
    cf: { cacheEverything: true, cacheTtl: 300 }
  });
  if (!response.ok) throw new Error(`Hugging Face page ${pageIndex} returned HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.models)) throw new Error(`Hugging Face page ${pageIndex} returned an invalid model list`);
  return data;
}

async function refreshModels(env) {
  const pages = await Promise.all(Array.from({ length: PAGE_COUNT }, (_, page) => fetchPage(page)));
  const seen = new Set();
  const models = pages.flatMap(page => page.models).filter(model => model?.id && !seen.has(model.id) && seen.add(model.id));
  const payload = {
    ...pages[0],
    models,
    numItemsPerPage: models.length,
    pageIndex: 0,
    sourcePages: PAGE_COUNT,
    fetchedAt: new Date().toISOString()
  };
  if (env.MODEL_CACHE) {
    await env.MODEL_CACHE.put(CACHE_KEY, JSON.stringify(payload), { expirationTtl: STALE_FOR_SECONDS });
  }
  return payload;
}

export async function onRequestGet({ env, waitUntil }) {
  let cached = null;
  if (env.MODEL_CACHE) {
    try { cached = await env.MODEL_CACHE.get(CACHE_KEY, "json"); } catch { /* continue without KV */ }
  }

  if (cached?.fetchedAt) {
    const age = Date.now() - new Date(cached.fetchedAt).getTime();
    if (age < FRESH_FOR_MS) return jsonResponse(cached, "HIT");

    waitUntil(refreshModels(env).catch(error => console.error("Background model refresh failed", error)));
    return jsonResponse(cached, "STALE");
  }

  try {
    return jsonResponse(await refreshModels(env), env.MODEL_CACHE ? "MISS" : "BYPASS");
  } catch (error) {
    if (cached) return jsonResponse(cached, "STALE-IF-ERROR");
    return jsonResponse({ error: "Hugging Face is temporarily unavailable", detail: error.message }, "ERROR", 502);
  }
}

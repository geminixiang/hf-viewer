const UPSTREAM = "https://huggingface.co/models-json";

export async function onRequestGet() {
  try {
    const response = await fetch(UPSTREAM, {
      headers: { Accept: "application/json", "User-Agent": "hf-viewer/1.0" },
      cf: { cacheEverything: true, cacheTtl: 120 }
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("Content-Type") || "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=120",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    return Response.json({ error: "Hugging Face is temporarily unavailable", detail: error.message }, { status: 502 });
  }
}

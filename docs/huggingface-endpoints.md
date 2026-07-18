# Hugging Face JSON and Hub API endpoint survey

Research date: 2026-07-18

This note lists Hugging Face endpoints verified with direct unauthenticated HTTP requests, with emphasis on data useful to HF Viewer and LLM discovery.

## Internal website JSON routes

These appear to be backend-for-frontend routes used by Hugging Face discovery pages. They are useful but should be considered less stable than documented Hub APIs.

| Endpoint | Result | Useful data |
|---|---:|---|
| [`/models-json`](https://huggingface.co/models-json) | 200 | 30 discovery models, authors, task, downloads, likes, parameters, widget output URLs, and rich inference-provider pricing/throughput/features |
| [`/datasets-json`](https://huggingface.co/datasets-json) | 200 | 30 datasets, active filters, downloads, likes, gated status, benchmark/trace flags, dataset-server metadata |
| [`/spaces-json`](https://huggingface.co/spaces-json) | 200 | 24 Spaces, SDK, runtime, title, description, emoji/colors, trending score, authors, likes and timestamps |
| [`/collections-json`](https://huggingface.co/collections-json) | 200 | Featured collections, owner, items, theme, upvotes, gating and sharing metadata |
| `/papers-json` | 404 | No equivalent route was found |

All four working routes expose page-size or paging metadata. Query parameters are not formally documented and must be validated independently.

## Public discovery endpoints

### Trending repositories

[`GET /api/trending`](https://huggingface.co/api/trending)

Returns a `recentlyTrending` array containing repository data and `repoType`. This can provide a more explicit cross-category trending feed than approximating a score locally.

### Papers

- [`GET /api/papers`](https://huggingface.co/api/papers) — current paper list with title, authors, summary, thumbnail, upvotes and project page.
- [`GET /api/daily_papers`](https://huggingface.co/api/daily_papers) — richer daily-paper records, including comments, media, submitter and organization.
- [`GET /api/papers/{paper_id}`](https://huggingface.co/api/papers/2607.15278) — individual paper details.
- `GET /api/papers/search?q=...` — paper search; this route is implemented by the official `huggingface_hub` client.

### Task taxonomy

[`GET /api/tasks`](https://huggingface.co/api/tasks)

Returns Hugging Face's task catalog, including descriptions and associated models, datasets, Spaces, demos, metrics and modality metadata. This is useful for replacing HF Viewer's hardcoded task labels with official descriptions.

### Filter taxonomies

- [`GET /api/models-tags-by-type`](https://huggingface.co/api/models-tags-by-type)
- [`GET /api/datasets-tags-by-type`](https://huggingface.co/api/datasets-tags-by-type)

These return official filter values for libraries, licenses, languages, pipeline tags, datasets, deployment options, modalities, formats, benchmark categories and dataset sizes.

### Metrics

[`GET /api/metrics`](https://huggingface.co/api/metrics)

Returns evaluation metric IDs, descriptions and backing Space IDs.

## Documented Hub repository APIs

The primary documentation is [Hub API Endpoints](https://huggingface.co/docs/hub/api). The official implementation is [`huggingface_hub/hf_api.py`](https://github.com/huggingface/huggingface_hub/blob/main/src/huggingface_hub/hf_api.py).

### Search/list repositories

- [`GET /api/models`](https://huggingface.co/api/models?limit=2)
- [`GET /api/datasets`](https://huggingface.co/api/datasets?limit=2)
- [`GET /api/spaces`](https://huggingface.co/api/spaces?limit=2)
- [`GET /api/collections`](https://huggingface.co/api/collections?limit=2)

Useful model-list query parameters include:

```text
search=
author=
filter=
pipeline_tag=
library=
language=
license=
sort=
direction=
limit=
full=
config=
expand[]=
```

Verified example:

```text
https://huggingface.co/api/models?pipeline_tag=text-generation&sort=downloads&direction=-1&limit=20
```

Unlike `/models-json`, `/api/models` accepts `direction=-1` and is better suited to controlled server-side search and pagination.

### Repository details

- [`GET /api/models/{namespace}/{repo}`](https://huggingface.co/api/models/zai-org/GLM-5.2)
- [`GET /api/datasets/{namespace}/{repo}`](https://huggingface.co/api/datasets/rajpurkar/squad)
- [`GET /api/spaces/{namespace}/{repo}`](https://huggingface.co/api/spaces/gradio/hello_world)
- `GET /api/{repo_type}s/{namespace}/{repo}/revision/{revision}`

Model details can request selected expansions instead of a large default response:

```text
GET /api/models/zai-org/GLM-5.2
  ?expand[]=downloadsAllTime
  &expand[]=cardData
  &expand[]=safetensors
  &expand[]=inferenceProviderMapping
```

Verified expansion data includes:

- `downloadsAllTime`
- Model card language, library, license and task
- Safetensors parameter totals broken down by dtype
- Inference-provider mapping, provider model IDs, task, live status and whether the provider is the model author

This endpoint complements `/models-json`: the latter currently contains price, throughput and provider feature flags, while the detail API provides card/license/language and artifact metadata.

### Repository files and history

- [`GET /api/models/{repo}/tree/{revision}`](https://huggingface.co/api/models/zai-org/GLM-5.2/tree/main?recursive=false&expand=false) — files/directories
- [`GET /api/models/{repo}/refs`](https://huggingface.co/api/models/zai-org/GLM-5.2/refs) — branches, tags and conversions
- [`GET /api/models/{repo}/commits/{revision}`](https://huggingface.co/api/models/zai-org/GLM-5.2/commits/main) — commit history
- [`GET /api/models/{repo}/discussions`](https://huggingface.co/api/models/zai-org/GLM-5.2/discussions) — community discussions and pull requests

The same route patterns generally support `datasets` and `spaces` as the repository type.

## Endpoints requiring authentication

Unauthenticated requests to these returned 401 during testing:

- `/api/whoami-v2`
- `/api/inference-providers`
- `/api/tags-by-type`
- `/api/openapi.json`
- Space secrets, variables, hardware mutations, storage and administrative endpoints

HF Viewer should not proxy authenticated user or administrative routes unless it later introduces secure server-side credentials and a clear user-facing requirement.

## Recommended HF Viewer integrations

1. **Model details on demand:** call `/api/models/{id}` with `cardData`, `safetensors`, `downloadsAllTime`, and `inferenceProviderMapping` expansions when a drawer opens.
2. **True catalog search:** use `/api/models` for queries beyond the 30 models returned by `/models-json`.
3. **LLM metadata:** display language, license, library, safetensors dtype/parameter totals, tags, architecture/config where available, and exact provider mappings.
4. **Official task descriptions:** enrich task filters with `/api/tasks` rather than maintaining only hardcoded labels.
5. **Trending:** use `/api/trending` as a direct signal instead of only a locally weighted downloads/likes score.
6. **Model activity:** optionally expose recent commits and discussion/PR counts in model details.
7. **Related ecosystem:** connect models to matching datasets, Spaces, collections and papers without mixing everything into the primary card grid.

## Stability guidance

- Prefer `/api/models`, `/api/datasets`, `/api/spaces`, repository detail/tree/ref/commit/discussion routes, and official `huggingface_hub` methods for durable integrations.
- Treat `*-json`, `/api/trending`, `/api/daily_papers`, `/api/tasks`, and tag-taxonomy endpoints as public-readable but potentially website-internal unless covered by official documentation/client code.
- Add response validation, cache results, tolerate missing fields, and keep upstream access behind the existing Cloudflare Function so route changes remain isolated.

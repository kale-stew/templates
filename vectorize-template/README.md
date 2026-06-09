# Vectorize Semantic Search

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/vectorize-template)

A Cloudflare Worker that does semantic search: it generates text embeddings with [Workers AI](https://developers.cloudflare.com/workers-ai/) and stores/queries them in a [Vectorize](https://developers.cloudflare.com/vectorize/) index.

<!-- dash-content-start -->

This template embeds text with the Workers AI `@cf/baai/bge-base-en-v1.5` model and upserts the vectors into a Vectorize index, then answers nearest-neighbour queries. Visit the deployed Worker for a small UI, or call the endpoints directly.

**Key features**

- `GET /insert?text=...` — embed a document and upsert it into the index (with the original text stored as metadata).
- `GET /search?q=...` — embed a query and return the top matches.
- Combines two bindings: Workers AI for embeddings and Vectorize for vector storage/search.

<!-- dash-content-end -->

## Getting Started

Outside of this repo, you can start a new project with this template using [C3](https://developers.cloudflare.com/pages/get-started/c3/) (the `create-cloudflare` CLI):

```bash
npm create cloudflare@latest -- --template=cloudflare/templates/vectorize-template
```

## Create the index

This template expects a Vectorize index named `vectorize-template-index` with dimensions matching the embedding model (768) and cosine distance:

```bash
npx wrangler vectorize create vectorize-template-index --dimensions=768 --metric=cosine
```

The index name must match `index_name` in `wrangler.jsonc`.

## Develop

```bash
npm install
npm run dev
```

Then insert a few documents and search:

```bash
curl "http://localhost:8787/insert?text=a%20story%20about%20an%20orange%20cloud"
curl "http://localhost:8787/search?q=orange%20cloud"
```

## Deploy

```bash
npm run deploy
```

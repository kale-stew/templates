# Sandboxes Starter

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/cloudflare/templates/tree/main/sandboxes-template)

<!-- dash-content-start -->

This is a [Sandboxes](https://developers.cloudflare.com/sandbox/) starter template. It runs untrusted code in an isolated, container-backed sandbox directly from a Worker using the [Sandbox SDK](https://github.com/cloudflare/sandbox-sdk).

**Key features**

- Execute commands and code in an isolated sandbox (`GET /run?code=...`).
- Read and write files in the sandbox filesystem (`GET /file`).
- Built on Workers + Durable Objects + Containers; the `Sandbox` Durable Object is provided by the SDK.

Common use cases: AI code execution, interactive dev environments, data analysis, and CI-style pipelines.

> [!NOTE]
> The Sandbox SDK is in beta and runs on [Containers](https://developers.cloudflare.com/containers/), which require the **Workers Paid** plan. Local development requires Docker (the first run builds the sandbox image).

<!-- dash-content-end -->

## Getting Started

Outside of this repo, you can start a new project with this template using [C3](https://developers.cloudflare.com/pages/get-started/c3/) (the `create-cloudflare` CLI):

```bash
npm create cloudflare@latest -- --template=cloudflare/templates/sandboxes-template
```

## Develop

Ensure [Docker is running locally](https://developers.cloudflare.com/sandbox/get-started/#ensure-docker-is-running-locally), then:

```bash
npm install
npm run dev
```

The first run builds the sandbox container image (2–3 minutes); subsequent runs are faster. Then try:

```bash
curl "http://localhost:8787/run?code=print(6*7)"
curl http://localhost:8787/file
```

## Deploy

```bash
npm run deploy
```

After the first deploy, wait 2–3 minutes for the container to provision before sending requests.

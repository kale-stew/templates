// Workers AI text-embedding model. Outputs 768-dimension vectors, so the
// Vectorize index must be created with `--dimensions=768 --metric=cosine`.
const EMBEDDING_MODEL = "@cf/baai/bge-base-en-v1.5";

interface EmbeddingResponse {
	data: number[][];
}

const HOME_PAGE = `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Vectorize Semantic Search</title>
		<style>
			body {
				font-family: system-ui, sans-serif;
				max-width: 42rem;
				margin: 4rem auto;
				padding: 0 1rem;
				line-height: 1.5;
			}
			form {
				display: flex;
				gap: 0.5rem;
				margin: 1rem 0;
			}
			input {
				flex: 1;
				padding: 0.5rem 0.75rem;
				font-size: 1rem;
			}
			button {
				padding: 0.5rem 1rem;
				font-size: 1rem;
				cursor: pointer;
			}
			code {
				background: #f2f2f2;
				padding: 0.1rem 0.3rem;
				border-radius: 0.25rem;
			}
		</style>
	</head>
	<body>
		<h1>Vectorize Semantic Search</h1>
		<p>
			Embed text with
			<a href="https://developers.cloudflare.com/workers-ai/">Workers AI</a> and
			store/query it in a
			<a href="https://developers.cloudflare.com/vectorize/">Vectorize</a> index.
		</p>
		<form action="/insert" method="get">
			<input name="text" placeholder="Add a document to the index" required />
			<button type="submit">Insert</button>
		</form>
		<form action="/search" method="get">
			<input name="q" placeholder="Search the index" required />
			<button type="submit">Search</button>
		</form>
		<p>
			Endpoints: <code>/insert?text=...</code> and <code>/search?q=...</code>
		</p>
	</body>
</html>
`;

async function embed(env: Env, text: string): Promise<number[]> {
	const response = (await env.AI.run(EMBEDDING_MODEL, {
		text: [text],
	})) as EmbeddingResponse;
	return response.data[0];
}

export default {
	async fetch(request, env): Promise<Response> {
		const url = new URL(request.url);

		// Insert: embed the text and upsert it into the index with metadata.
		if (url.pathname === "/insert") {
			const text = url.searchParams.get("text");
			if (!text) {
				return new Response("Missing `text` query parameter.", { status: 400 });
			}
			const values = await embed(env, text);
			const id = crypto.randomUUID();
			const mutation = await env.VECTORIZE.upsert([
				{ id, values, metadata: { text } },
			]);
			return Response.json({ id, mutation });
		}

		// Search: embed the query and return the nearest neighbours.
		if (url.pathname === "/search") {
			const q = url.searchParams.get("q");
			if (!q) {
				return new Response("Missing `q` query parameter.", { status: 400 });
			}
			const values = await embed(env, q);
			const matches = await env.VECTORIZE.query(values, {
				topK: 3,
				returnMetadata: "all",
			});
			return Response.json(matches);
		}

		return new Response(HOME_PAGE, {
			headers: { "content-type": "text/html; charset=utf-8" },
		});
	},
} satisfies ExportedHandler<Env>;

import { getSandbox, proxyToSandbox, type Sandbox } from "@cloudflare/sandbox";

// The Sandbox Durable Object must be exported from the Worker entry point.
export { Sandbox } from "@cloudflare/sandbox";

const HOME_PAGE = `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Sandboxes Starter</title>
		<style>
			body {
				font-family: system-ui, sans-serif;
				max-width: 42rem;
				margin: 4rem auto;
				padding: 0 1rem;
				line-height: 1.5;
			}
			code {
				background: #f2f2f2;
				padding: 0.1rem 0.3rem;
				border-radius: 0.25rem;
			}
		</style>
	</head>
	<body>
		<h1>Sandboxes Starter</h1>
		<p>
			This Worker runs code in an isolated
			<a href="https://developers.cloudflare.com/sandbox/">Sandbox</a> container.
		</p>
		<ul>
			<li><code>GET /run?code=...</code> — execute Python in the sandbox</li>
			<li><code>GET /file</code> — write then read a file in the sandbox</li>
		</ul>
	</body>
</html>
`;

export default {
	async fetch(request, env): Promise<Response> {
		// Required so the sandbox can serve preview URLs for exposed ports.
		const proxyResponse = await proxyToSandbox(request, env);
		if (proxyResponse) return proxyResponse;

		const url = new URL(request.url);
		const sandbox = getSandbox(env.Sandbox, "demo-sandbox");

		// Execute a snippet of Python inside the isolated sandbox.
		if (url.pathname === "/run") {
			const code =
				url.searchParams.get("code") ?? "print('Hello from the sandbox!')";
			const result = await sandbox.exec(`python3 -c ${JSON.stringify(code)}`);
			return Response.json({
				success: result.success,
				stdout: result.stdout,
				stderr: result.stderr,
			});
		}

		// Demonstrate the sandbox filesystem: write a file, then read it back.
		if (url.pathname === "/file") {
			await sandbox.writeFile("/workspace/hello.txt", "Hello, Sandbox!");
			const file = await sandbox.readFile("/workspace/hello.txt");
			return Response.json({ content: file.content });
		}

		return new Response(HOME_PAGE, {
			headers: { "content-type": "text/html; charset=utf-8" },
		});
	},
} satisfies ExportedHandler<Env>;

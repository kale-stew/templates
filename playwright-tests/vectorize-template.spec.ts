import { test, expect } from "./fixtures";

// Insert/search call Workers AI + Vectorize, which need real bindings, so these
// tests cover the deterministic, binding-free paths: the home-page UI and the
// query-parameter validation. The embedding/search happy path is exercised in
// live/deployed E2E.
test.describe("Vectorize Semantic Search Template", () => {
	test("Should render the search UI on the home page", async ({
		page,
		templateUrl,
	}) => {
		await page.goto(templateUrl);

		await expect(
			page.getByRole("heading", { name: "Vectorize Semantic Search" }),
		).toBeVisible();
		await expect(
			page.getByPlaceholder("Add a document to the index"),
		).toBeVisible();
		await expect(page.getByPlaceholder("Search the index")).toBeVisible();
		await expect(page.getByRole("button", { name: "Insert" })).toBeVisible();
		await expect(page.getByRole("button", { name: "Search" })).toBeVisible();
	});

	test("Should serve the home page as HTML", async ({ page, templateUrl }) => {
		const response = await page.goto(templateUrl);

		expect(response?.status()).toBe(200);
		expect(response?.headers()["content-type"]).toContain("text/html");
	});

	test("Should document the insert and search endpoints", async ({
		page,
		templateUrl,
	}) => {
		await page.goto(templateUrl);

		await expect(
			page.getByText("/insert?text=", { exact: false }),
		).toBeVisible();
		await expect(page.getByText("/search?q=", { exact: false })).toBeVisible();
	});

	test("Should reject /insert without text", async ({ page, templateUrl }) => {
		const response = await page.goto(`${templateUrl}/insert`);

		expect(response?.status()).toBe(400);
		await expect(page.locator("body")).toContainText("Missing `text`");
	});

	test("Should reject /search without a query", async ({
		page,
		templateUrl,
	}) => {
		const response = await page.goto(`${templateUrl}/search`);

		expect(response?.status()).toBe(400);
		await expect(page.locator("body")).toContainText("Missing `q`");
	});
});

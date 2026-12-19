import { test, expect } from "@playwright/test";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
test("brand, navigation, published reading, figure, PDF and refresh", async ({
  page,
}) => {
  await page.goto(`${prefix}/`);
  await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(3);
  await page.getByRole("link", { name: "Explore posts" }).click();
  await expect(
    page.getByRole("heading", { name: "Posts", exact: true }),
  ).toBeVisible();
  if (process.env.PORTFOLIO_TEST_MODE === "1") {
    await page.getByRole("link", { name: "fixture-one", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/posts/fixture-one/$`));
    await expect(
      page.getByRole("heading", { name: "fixture-one", exact: true, level: 1 }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByAltText("Notebook mark")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Download fixture PDF" }),
    ).toHaveAttribute("href", `${prefix}/content/assets/site/example.pdf`);
    await expect(page).toHaveTitle("fixture-one | My Notebook by Varad");
  }
});
test("unknown/draft requests return true 404", async ({ request }) => {
  for (const slug of ["unknown", "private", "__empty__"]) {
    const r = await request.get(`${prefix}/posts/${slug}/`);
    expect(r.status()).toBe(404);
    expect(await r.text()).not.toContain("SECRET-BODY");
  }
});
test("core reading remains available without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:4173${prefix}/posts/`);
  await expect(
    page.getByRole("heading", { name: "Posts", exact: true }),
  ).toBeVisible();
  if (process.env.PORTFOLIO_TEST_MODE === "1") {
    await page.getByRole("link", { name: "fixture-one", exact: true }).click();
    await expect(page.getByText("A published fixture body.")).toBeVisible();
  }
  await context.close();
});

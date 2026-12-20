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

test("Mermaid fences hydrate into diagrams on authored posts", async ({
  page,
}) => {
  test.skip(
    process.env.PORTFOLIO_TEST_MODE === "1",
    "Fixture content intentionally has no Mermaid diagram",
  );
  await page.goto(
    `${prefix}/posts/camunda-8-getting-started-local-setup/`,
  );
  const diagram = page.locator('[role="img"][aria-label="Mermaid diagram"]');
  await expect(diagram.locator("svg")).toHaveCount(1);
  await expect(diagram.locator("svg")).toBeVisible();
  await expect(diagram.locator("pre")).toHaveCount(0);
  await page.getByRole("button", { name: "Open diagram in enlarged view" }).click();
  const dialog = page.getByRole("dialog", { name: "Enlarged diagram" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("svg")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});

test("copy button copies the displayed code", async ({ page, context, browserName }) => {
  test.skip(process.env.PORTFOLIO_TEST_MODE === "1", "Authored tutorial test");
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  } else {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (value: string) => {
            document.documentElement.dataset.copiedCode = value;
          },
        },
      });
    });
  }
  await page.goto(`${prefix}/posts/camunda-8-getting-started-local-setup/`);
  const button = page.getByRole("button", { name: "Copy code" }).first();
  await button.click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
  const copied = browserName === "chromium"
    ? await page.evaluate(() => navigator.clipboard.readText())
    : await page.evaluate(() => document.documentElement.dataset.copiedCode);
  expect(copied).toContain("node --version");
});

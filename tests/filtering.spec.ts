import { test, expect } from "@playwright/test";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
test("content-derived single-topic filter and count", async ({ page }) => {
  test.skip(
    process.env.PORTFOLIO_TEST_MODE !== "1",
    "Requires six-post fixture",
  );
  await page.goto(`${prefix}/posts/`);
  await expect(page.getByRole("status")).toHaveText("6 posts");
  await expect(page.getByRole("button", { name: "SECRET-TOPIC" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Architecture", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("3 posts");
  await expect(page.getByRole("button", { pressed: true })).toHaveCount(1);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("6 posts");
  await expect(
    page.getByRole("link", { name: "fixture-six", exact: true }),
  ).toBeVisible();
});
test("authored collection retains All and usable content or an empty state", async ({
  page,
}) => {
  test.skip(process.env.PORTFOLIO_TEST_MODE === "1", "Authored content only");
  await page.goto(`${prefix}/posts/`);
  await expect(
    page.getByRole("button", { name: "All", exact: true }),
  ).toBeVisible();
  const articles = page.locator("main article");
  if (await articles.count()) {
    await expect(
      articles.first().getByRole("heading").getByRole("link"),
    ).toBeVisible();
  } else {
    await expect(page.getByText("No posts yet")).toBeVisible();
  }
});
test("a refreshed static collection resets topic selection to All", async ({
  page,
}) => {
  test.skip(process.env.PORTFOLIO_TEST_MODE !== "1", "Requires topic fixture");
  await page.goto(`${prefix}/posts/`);
  await page.getByRole("button", { name: "Architecture", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "All", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status")).toHaveText("6 posts");
});

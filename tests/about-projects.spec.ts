import { test, expect } from "@playwright/test";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
test("About renders authored content or the isolated reviewed fixture", async ({
  page,
}) => {
  await page.goto(`${prefix}/about/`);
  if (process.env.PORTFOLIO_TEST_MODE === "1") {
    await expect(
      page.getByRole("heading", { name: "Fixture biography", exact: true }),
    ).toBeVisible();
    await expect(page.getByAltText("Authorized fixture image")).toBeVisible();
  } else {
    await expect(
      page.getByRole("heading", {
        name: "I'm Varad. An architect who still builds.",
        level: 1,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Keeping architecture connected to delivery",
      }),
    ).toBeVisible();
    await expect(
      page.getByText("Bengaluru, India", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Biography coming soon.")).toHaveCount(0);
    await expect(page.locator('img[src*="developer-placeholder"]')).toHaveCount(
      0,
    );
  }
});
test("published project detail uses separate namespace without extra nav", async ({
  page,
}) => {
  test.skip(
    process.env.PORTFOLIO_TEST_MODE !== "1",
    "Requires project fixture",
  );
  await page.goto(`${prefix}/projects/fixture-one/`);
  await expect(
    page.getByRole("heading", { name: "Fixture project", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(3);
});

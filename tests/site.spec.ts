import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const routes = [
  "/",
  "/posts/",
  "/about/",
  ...(process.env.PORTFOLIO_TEST_MODE === "1"
    ? ["/posts/fixture-one/", "/projects/fixture-one/"]
    : []),
];
for (const route of routes)
  for (const colorScheme of ["light", "dark"] as const)
    test(`${route} ${colorScheme}: responsive and accessible`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      for (const width of [320, 600, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${prefix}${route}`);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
      }
      const scan = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: "Skip to content" }),
      ).toBeFocused();
    });
test("all local image and icon references return successfully", async ({
  page,
  request,
}) => {
  for (const route of routes) {
    await page.goto(`${prefix}${route}`);
    const urls = await page
      .locator('img,link[rel="icon"]')
      .evaluateAll((elements) =>
        elements
          .map((e) => e.getAttribute("src") ?? e.getAttribute("href"))
          .filter((u): u is string => Boolean(u)),
      );
    for (const url of urls) expect((await request.get(url)).status()).toBe(200);
  }
});
test("capture pages for visual review", async ({ page }, info) => {
  test.skip(
    info.project.name !== "chromium",
    "One set of review images is sufficient",
  );
  for (const route of routes)
    for (const width of [320, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${prefix}${route}`);
      await page.screenshot({
        path: info.outputPath(
          `${route.replaceAll("/", "-") || "home"}-${width}.png`,
        ),
        fullPage: true,
      });
    }
});

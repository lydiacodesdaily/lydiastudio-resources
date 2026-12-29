import { expect, test, type Locator } from "@playwright/test";

// Click helpers can silently scroll a covered field away from the obstruction.
// Check both ends of the field in place, including the native dropdown arrow.
async function checkAtEdge(control: Locator, edge: "top" | "bottom") {
  await control.evaluate((el, edge) => {
    const box = el.getBoundingClientRect();
    const top = edge === "top" ? (innerWidth < 640 ? 16 : 24)
      : innerHeight - (innerWidth < 640 ? 48 : 52) - box.height / 2;
    window.scrollBy({ top: box.top - top, behavior: "instant" });
  }, edge);
  await expect.poll(() => control.evaluate(el => {
    const box = el.getBoundingClientRect();
    const y = box.top + box.height / 2;
    return [box.left + 28, box.left + box.width / 2, box.right - 20]
      .map(x => el.contains(document.elementFromPoint(x, y)));
  })).toEqual([true, true, true]);
}

for (const viewport of [{ width: 375, height: 667 }, { width: 1112, height: 619 }]) {
  test.describe(`Resource filters at ${viewport.width}px`, () => {
    test.use({ viewport });
    test.beforeEach(async ({ page }) => {
      await page.route("https://www.google.com/s2/**", route => route.abort());
      await page.goto("/");
    });

    test("Studio link leaves the disclosure and dropdowns reachable", async ({ page }) => {
      const more = page.getByText("More filters", { exact: false });
      await checkAtEdge(more, "top");
      await more.click();
      const fields = page.getByRole("combobox");
      await expect(fields).toHaveCount(3);
      for (const field of await fields.all()) await checkAtEdge(field, "top");
    });

    test("Back to top clears the filters when scrolling up from results", async ({ page }) => {
      await page.getByText("More filters", { exact: false }).click();
      const up = page.getByRole("button", { name: "Scroll to top" });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await expect(up).toBeVisible();
      const fields = page.getByRole("combobox");
      await expect(fields).toHaveCount(3);
      for (const field of (await fields.all()).reverse()) await checkAtEdge(field, "bottom");
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await up.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

test("search can recover from no results without reloading", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://www.google.com/s2/**", route => route.abort());
  expect((await page.goto("/"))?.ok()).toBe(true);
  const search = page.getByPlaceholder("Search for something specific...");
  const first = page.getByRole("heading", { level: 3 }).first();
  await expect(first).toBeVisible();
  await search.fill("unmatched-resource-00891");
  await expect(first).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters and start over" }).click();
  await expect(search).toHaveValue("");
  await expect(first).toBeVisible();
  expect(errors).toEqual([]);
});

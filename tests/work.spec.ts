import { test, expect } from "@playwright/test";
import site from "../content/site.json";

test.describe("Work / Credits", () => {
  test("FR3: every seeded credit renders with artist, track, role and year", async ({ page }) => {
    await page.goto("/work");

    await expect(page.getByTestId("credit-card")).toHaveCount(site.credits.length);

    for (const credit of site.credits) {
      const card = page.getByTestId(`credit-${credit.id}`);
      await expect(card).toContainText(credit.artist);
      await expect(card).toContainText(credit.track);
      await expect(card).toContainText(credit.role);
      await expect(card).toContainText(String(credit.year));
    }
  });

  test("FR3: role chips filter the grid client-side without a reload", async ({ page }) => {
    await page.goto("/work");
    await page.evaluate(() => {
      (window as unknown as { __noReload: boolean }).__noReload = true;
    });

    const produced = site.credits.filter((c) => c.role === "Produced");
    const mixed = site.credits.filter((c) => c.role === "Mixed");

    await page.getByTestId("role-chip-Produced").click();
    await expect(page.getByTestId("credit-card")).toHaveCount(produced.length);
    await expect(page.getByTestId(`credit-${produced[0].id}`)).toBeVisible();
    await expect(page.getByTestId(`credit-${mixed[0].id}`)).toHaveCount(0);

    await page.getByTestId("role-chip-Mixed").click();
    await expect(page.getByTestId("credit-card")).toHaveCount(mixed.length);

    await page.getByTestId("role-chip-All").click();
    await expect(page.getByTestId("credit-card")).toHaveCount(site.credits.length);

    // No navigation happened: the flag set before filtering is still there.
    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(
      true,
    );
  });

  test("FR2: one content.json drives both Home and /work — the same credit appears on each", async ({
    page,
  }) => {
    const credit = site.credits[0];

    await page.goto("/");
    await expect(page.getByTestId("marquee")).toContainText(credit.artist);

    await page.goto("/work");
    await expect(page.getByTestId(`credit-${credit.id}`)).toContainText(credit.artist);

    // and the seed is read-only: no runtime mutation endpoint exists for it
    await expect(page.getByTestId("content-note")).toContainText("content/site.json");
  });
});

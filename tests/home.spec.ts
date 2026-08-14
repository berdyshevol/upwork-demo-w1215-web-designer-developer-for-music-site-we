import { test, expect } from "@playwright/test";
import site from "../content/site.json";

test.describe("Home — four paths, one content file", () => {
  test("AC1: hero renders and each of the four path CTAs leads somewhere real or is labelled external", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByTestId("hero-name")).toHaveText(site.profile.name);
    await expect(page.getByTestId("hero-positioning")).toContainText(
      site.profile.positioning.slice(0, 40),
    );

    for (const path of site.paths) {
      const card = page.getByTestId(`path-card-${path.id}`);
      await expect(card).toBeVisible();
      await expect(card).toContainText(path.label);
      await expect(card).toHaveAttribute("href", path.href);
      if (path.kind === "external") {
        await expect(card).toContainText("External");
      }
    }

    await expect(page.getByTestId("path-card-book-session")).toBeVisible();
    await expect(page.getByTestId("path-card-work-with-me")).toBeVisible();
    await expect(page.getByTestId("path-card-join-skool")).toBeVisible();
    await expect(page.getByTestId("path-card-explore-work")).toBeVisible();
  });

  test('AC1/FR10: "Book a Session" reaches Apply with intent pre-selected in 2 taps on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    // Tap 1
    await page.getByTestId("path-card-book-session").click();
    await expect(page).toHaveURL(/\/studio$/);
    await expect(page.getByTestId("session-type-single-day")).toBeVisible();

    // Tap 2
    await page.getByTestId("studio-apply-cta").click();
    await expect(page).toHaveURL(/\/apply\?intent=studio-session/);

    await expect(page.getByTestId("intent-studio-session")).toBeChecked();
    await expect(page.getByTestId("selected-intent")).toContainText("Studio Session");
  });

  test("FR2: the credit marquee and plaques are rendered from content.json", async ({ page }) => {
    await page.goto("/");

    const marquee = page.getByTestId("marquee");
    await expect(marquee).toBeVisible();
    for (const credit of site.credits.slice(0, 4)) {
      await expect(marquee).toContainText(credit.artist);
      await expect(marquee).toContainText(credit.track);
    }

    await expect(page.getByTestId("plaques")).toContainText(site.profile.plaques[0].label);

    for (const social of site.profile.socials) {
      await expect(page.getByTestId(`social-${social.id}`)).toHaveAttribute("href", social.href);
    }
  });
});

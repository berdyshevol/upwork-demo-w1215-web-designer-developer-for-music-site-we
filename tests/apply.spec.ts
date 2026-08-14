import { test, expect } from "@playwright/test";
import { completeApplication, useMockKey } from "./helpers";

test.describe("Apply — qualification flow", () => {
  test("FR4: the three steps validate per step and never reload the page", async ({ page }) => {
    await page.goto("/apply");
    await page.evaluate(() => {
      (window as unknown as { __noReload: boolean }).__noReload = true;
    });

    await expect(page.getByTestId("step-indicator")).toContainText("Step 1 of 3");

    // Step 1 blocks on an empty artist name
    await page.getByTestId("next-step").click();
    await expect(page.getByTestId("field-error")).toBeVisible();
    await expect(page.getByTestId("step-indicator")).toContainText("Step 1 of 3");

    await page.getByTestId("field-artistName").fill("Nova Lane");
    await page.getByTestId("projectType-ep-album").click();
    await page.getByTestId("next-step").click();
    await expect(page.getByTestId("step-indicator")).toContainText("Step 2 of 3");

    // Step 2 blocks until budget and timeline are chosen
    await page.getByTestId("next-step").click();
    await expect(page.getByTestId("field-error")).toBeVisible();
    await expect(page.getByTestId("step-indicator")).toContainText("Step 2 of 3");

    await page.getByTestId("budget-3k-10k").click();
    await page.getByTestId("timeline-asap").click();
    await page.getByTestId("next-step").click();
    await expect(page.getByTestId("step-indicator")).toContainText("Step 3 of 3");

    // Step 3 blocks on a missing / malformed link
    await page.getByTestId("submit-application").click();
    await expect(page.getByTestId("field-error")).toBeVisible();
    await page.getByTestId("field-link-0").fill("not a url");
    await page.getByTestId("submit-application").click();
    await expect(page.getByTestId("field-error")).toBeVisible();
    await expect(page).toHaveURL(/\/apply$/);

    // Back still works, and nothing ever navigated
    await page.getByTestId("prev-step").click();
    await expect(page.getByTestId("step-indicator")).toContainText("Step 2 of 3");
    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(
      true,
    );
  });

  test("AC2/FR5/FR7: submitting returns a tier, a reply quoting the visitor's own words, and a live recommended path", async ({
    page,
  }) => {
    await useMockKey(page);
    await page.goto("/apply?intent=studio-session");
    await expect(page.getByTestId("byok-hint")).toHaveCount(0);

    await completeApplication(page, { artistName: "Nova Lane" });

    await expect(page.getByTestId("tier-badge")).toHaveText("Priority");
    const reply = page.getByTestId("reply");
    await expect(reply).toContainText("Nova Lane");
    await expect(reply).toContainText("Album / EP");

    const rec = page.getByTestId("recommended-path");
    await expect(rec).toHaveText(/Artist Development/);
    await expect(rec).toHaveAttribute("href", "/apply?intent=partnership");

    await expect(page.getByTestId("result-source")).toContainText("live AI");

    // the CTA really goes somewhere
    await rec.click();
    await expect(page).toHaveURL(/\/apply\?intent=partnership/);
  });

  test("AC3/FR6: with no API key at all the same submission still returns tier, reply and recommendation — no error state", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (e) => consoleErrors.push(String(e)));

    await page.goto("/apply");
    await expect(page.getByTestId("byok-hint")).toContainText(
      "Choose a provider and paste your API key in Settings to enable live AI.",
    );

    await completeApplication(page, { artistName: "Nova Lane" });

    await expect(page.getByTestId("tier-badge")).toHaveText("Priority");
    await expect(page.getByTestId("reply")).toContainText("Nova Lane");
    await expect(page.getByTestId("recommended-path")).toHaveText(/Artist Development/);
    await expect(page.getByTestId("result-source")).toContainText("built-in scorer");

    await expect(page.getByTestId("error-state")).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test("FR6 edge: a thin application is scored Not Yet and pointed at the community", async ({
    page,
  }) => {
    await page.goto("/apply");
    await completeApplication(page, {
      artistName: "Ash",
      projectType: "single",
      budget: "under-1k",
      timeline: "exploring",
      links: ["https://soundcloud.com/ash"],
      notes: "just starting",
    });

    await expect(page.getByTestId("tier-badge")).toHaveText("Not Yet");
    await expect(page.getByTestId("recommended-path")).toHaveText(/Skool Community/);
    await expect(page.getByTestId("recommended-path")).toHaveAttribute(
      "href",
      "https://www.skool.com",
    );
  });

  test("AC5/FR8/FR9: the result URL reproduces the identical result in a fresh browser, and /apply restores the prior result", async ({
    page,
    browser,
  }) => {
    await page.goto("/apply");
    await completeApplication(page, { artistName: "Nova Lane" });

    const sharedUrl = page.url();
    expect(sharedUrl).toContain("/apply/result?d=");
    const tier = await page.getByTestId("tier-badge").innerText();
    const recommendation = await page.getByTestId("recommended-path").innerText();
    const reply = await page.getByTestId("reply").innerText();

    // A different browser, no cookie, no server state
    const fresh = await browser.newContext();
    const other = await fresh.newPage();
    await other.goto(sharedUrl);
    await expect(other.getByTestId("tier-badge")).toHaveText(tier);
    await expect(other.getByTestId("recommended-path")).toHaveText(recommendation);
    await expect(other.getByTestId("reply")).toHaveText(reply);
    // ...and it has no restored state of its own
    await other.goto("/apply");
    await expect(other.getByTestId("apply-form")).toBeVisible();
    await fresh.close();

    // The original browser still has its own result waiting on /apply
    await page.goto("/apply");
    await expect(page.getByTestId("restored-result")).toBeVisible();
    await expect(page.getByTestId("restored-result")).toContainText("Nova Lane");
    await expect(page.getByTestId("tier-badge")).toHaveText(tier);

    // and it survives a reload (state rides with the visitor, not an instance)
    await page.reload();
    await expect(page.getByTestId("tier-badge")).toHaveText(tier);
  });

  test('FR8: "Start over" clears the restored result and returns a blank form', async ({ page }) => {
    await page.goto("/apply");
    await completeApplication(page, { artistName: "Nova Lane" });

    await page.goto("/apply");
    await expect(page.getByTestId("restored-result")).toBeVisible();

    await page.getByTestId("start-over").click();

    await expect(page.getByTestId("apply-form")).toBeVisible();
    await expect(page.getByTestId("restored-result")).toHaveCount(0);
    await expect(page.getByTestId("field-artistName")).toHaveValue("");
    await expect(page.getByTestId("step-indicator")).toContainText("Step 1 of 3");

    await page.reload();
    await expect(page.getByTestId("apply-form")).toBeVisible();
  });

  test("FR7: Copy summary puts the tier, reply and recommendation on the clipboard", async ({
    page,
  }) => {
    await page.goto("/apply");
    await completeApplication(page, { artistName: "Nova Lane" });

    await page.getByTestId("copy-summary").click();
    await expect(page.getByTestId("copy-summary")).toContainText("Copied");

    const summary = await page.getByTestId("summary-text").innerText();
    expect(summary).toContain("Nova Lane");
    expect(summary).toContain("Priority");
    expect(summary).toContain("Artist Development");
  });
});

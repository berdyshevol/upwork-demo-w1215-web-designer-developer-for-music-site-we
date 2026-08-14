import { test, expect } from "@playwright/test";

test.describe("BYOK settings", () => {
  test("the key gate: no key disables live AI with a hint, saving one enables it", async ({
    page,
  }) => {
    await page.goto("/apply");
    await expect(page.getByTestId("byok-hint")).toBeVisible();

    await page.goto("/settings");
    await expect(page.getByTestId("byok-status")).toContainText("Mock mode");

    await page.getByTestId("provider-select").selectOption("openai");
    await expect(page.getByTestId("apikey-input")).toHaveAttribute("aria-label", "OpenAI API key");
    await expect(page.getByTestId("model-select").locator("option").first()).toHaveText(
      "gpt-4o-mini",
    );

    await page.getByTestId("provider-select").selectOption("google");
    await expect(page.getByTestId("apikey-input")).toHaveAttribute("aria-label", "Google API key");
    await expect(page.getByTestId("model-select").locator("option").first()).toHaveText(
      "gemini-2.0-flash",
    );

    await page.getByTestId("provider-select").selectOption("anthropic");
    await expect(page.getByTestId("apikey-input")).toHaveAttribute(
      "aria-label",
      "Anthropic API key",
    );
    await expect(page.getByTestId("model-select").locator("option").first()).toHaveText(
      "claude-haiku-4-5",
    );

    await page.getByTestId("apikey-input").fill("sk-ant-demo-key");
    await page.getByTestId("save-byok").click();
    await expect(page.getByTestId("byok-status")).toContainText("Live AI enabled");

    const stored = await page.evaluate(() => window.localStorage.getItem("byok"));
    expect(JSON.parse(stored ?? "{}")).toEqual({
      provider: "anthropic",
      apiKey: "sk-ant-demo-key",
      model: "claude-haiku-4-5",
    });

    await page.goto("/apply");
    await expect(page.getByTestId("byok-hint")).toHaveCount(0);
  });

  test("Clear wipes the stored key and the gate closes again", async ({ page }) => {
    // Seed once for this tab. addInitScript runs on every navigation, so an
    // unguarded seed would silently restore the key the test just cleared.
    await page.addInitScript(() => {
      if (window.sessionStorage.getItem("seeded")) return;
      window.sessionStorage.setItem("seeded", "1");
      window.localStorage.setItem(
        "byok",
        JSON.stringify({ provider: "anthropic", apiKey: "sk-ant-demo-key", model: "claude-haiku-4-5" }),
      );
    });

    await page.goto("/settings");
    await expect(page.getByTestId("byok-status")).toContainText("Live AI enabled");

    await page.getByTestId("clear-byok").click();
    await expect(page.getByTestId("byok-status")).toContainText("Mock mode");
    expect(await page.evaluate(() => window.localStorage.getItem("byok"))).toBeNull();

    await page.goto("/apply");
    await expect(page.getByTestId("byok-hint")).toBeVisible();
  });
});

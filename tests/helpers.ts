import type { Page } from "@playwright/test";

export const MOCK_BYOK = {
  provider: "mock",
  apiKey: "test-key",
  model: "mock",
};

/** Seed the visitor's BYOK blob before any app script runs. */
export async function useMockKey(page: Page, blob: unknown = MOCK_BYOK) {
  await page.addInitScript((value) => {
    window.localStorage.setItem("byok", JSON.stringify(value));
  }, blob);
}

export interface AnswerInput {
  artistName: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  links?: string[];
  notes?: string;
}

/** Drive the three steps of the apply form and submit. */
export async function completeApplication(page: Page, input: AnswerInput) {
  const {
    artistName,
    projectType = "ep-album",
    budget = "3k-10k",
    timeline = "asap",
    links = ["https://open.spotify.com/artist/nova", "https://instagram.com/nova"],
    notes = "Six records written, tracked rough at home, and I want them to sound like a real release.",
  } = input;

  await page.getByTestId("field-artistName").fill(artistName);
  await page.getByTestId(`projectType-${projectType}`).click();
  await page.getByTestId("next-step").click();

  await page.getByTestId(`budget-${budget}`).click();
  await page.getByTestId(`timeline-${timeline}`).click();
  await page.getByTestId("next-step").click();

  for (const [i, link] of links.entries()) {
    if (i > 0) await page.getByTestId("add-link").click();
    await page.getByTestId(`field-link-${i}`).fill(link);
  }
  await page.getByTestId("field-notes").fill(notes);
  await page.getByTestId("submit-application").click();

  await page.waitForURL(/\/apply\/result\?d=/);
}

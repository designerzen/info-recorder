import { expect, test } from "@playwright/test";
import { mockRecorder } from "./helpers/recorderFixture";

test("settings remain reachable before recording and return keyboard focus", async ({ page }) => {
  await mockRecorder(page);
  await page.goto("/");
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  await expect(page.getByRole("dialog", { name: "User settings" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(page.locator("button:visible")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Start recording", exact: true })).toBeEnabled();
});

test("an empty screen shows Word-Trail branding and RIX link without transcript clutter", async ({ page }) => {
  await mockRecorder(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Word-Trail" })).toBeVisible();
  const rixLink = page.getByRole("link", { name: /RIX Inclusive Research/i });
  await expect(rixLink).toBeVisible();
  await expect(rixLink).toHaveAttribute("href", "https://www.rixinclusiveresearch.org/");
  await expect(page.locator(".workspace-tabs, .playback-gadget, .transcript-download-menu, .activity-progress-panel")).toHaveCount(0);
  await expect(page.locator(".hero-copy, .hero-kicker, .empty-state")).toHaveCount(0);
});

test("presentation views switch cleanly and settings persist across reloads", async ({ page }) => {
  await mockRecorder(page, { text: "First sentence here." });
  await page.goto("/");

  await page.getByRole("tab", { name: "Timeline", exact: true }).click();
  await expect(page.locator(".timeline-list")).toBeVisible();
  await expect(page.locator(".timeline-row")).toHaveCount(1);

  await page.getByRole("tab", { name: "Cards", exact: true }).click();
  await expect(page.locator(".cards-list")).toBeVisible();
  await expect(page.locator(".phrase-card")).toHaveCount(1);

  await page.getByRole("tab", { name: "Focus", exact: true }).click();
  await expect(page.locator(".focus-stage")).toBeVisible();
  await expect(page.locator(".focus-sentence")).toContainText("First sentence here.");

  // Quick Talk mode toggle in the toolbar stays synced and persistent
  const talkMode = page.getByLabel("Talk mode", { exact: true });
  await expect(talkMode).toBeVisible();
  await talkMode.selectOption("woof:juno");

  // Keyboard shortcuts guide opens with ? and closes with Escape
  await page.keyboard.press("?");
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden();

  // Verify settings, Talk mode, and active presentation mode persist on a clean reload without query params
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Transcription model", { exact: true }).selectOption("wasm:base.en-q5_1");
  await page.getByRole("button", { name: "Done", exact: true }).click();

  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Focus", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByLabel("Talk mode", { exact: true })).toHaveValue("woof:juno");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByLabel("Transcription model", { exact: true })).toHaveValue("wasm:base.en-q5_1");
});

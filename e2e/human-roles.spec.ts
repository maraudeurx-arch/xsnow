import { expect, test } from "@playwright/test";
import { seedLocalProfile, skipConsent, stubIdeaInbox } from "./helpers";

test.describe("Devenir relecteur and Vérifier les vidéos", () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
    await seedLocalProfile(page);
    await stubIdeaInbox(page);
  });

  test("Support technique lists both sections and opens the pages", async ({ page }) => {
    await page.goto("gagner-maintenant/");
    const reviewer = page.locator("[data-earn-reviewer-cta]");
    const videos = page.locator("[data-earn-video-verify-cta]");
    await expect(reviewer).toContainText("Devenir relecteur");
    await expect(videos).toContainText("Vérifier les vidéos");
    expect(await reviewer.getAttribute("href")).toContain("devenir-relecteur");
    expect(await videos.getAttribute("href")).toContain("verifier-videos");

    await reviewer.click();
    await expect(page.locator("[data-human-role=reviewer]")).toBeVisible();
    await expect(page.locator("[data-human-role-visual]")).toBeVisible();
    await expect(page.locator("[data-human-role-intro-video]")).toContainText("1 min");
    await expect(page.locator("[data-human-role-rule]")).toContainText("relu par un humain");
    await expect(page.locator("[data-human-role-rule]")).toContainText("Une IA ne signe jamais comme humain");
    await expect(page.locator("[data-human-role-steps] li")).toHaveCount(7);
  });

  test("the video page title does not say « jumeau », and a Canadian country is refused", async ({ page }) => {
    await page.goto("verifier-videos/");
    const board = page.locator("[data-human-role=videoVerify]");
    await expect(board).toBeVisible();
    await expect(page.getByRole("heading", { name: "Vérifier les vidéos" })).toBeVisible();
    await expect(board).not.toContainText(/^Vérifier les vidéos du jumeau$/);
    await expect(page.locator("h2")).not.toContainText(/jumeau/i);
    await expect(page.locator("[data-human-role-rule]")).toContainText("Vidéo générée par l’IA");

    const form = page.locator("[data-human-role-form]");
    await form.locator("[data-human-role-country]").fill("Canada");
    await form.locator("[data-human-role-languages]").fill("Français");
    await form.locator("[data-human-role-adult]").check();
    await form.locator("[data-human-role-developing]").check();
    await form.locator("[data-human-role-rule-box]").check();
    await form.locator("[data-human-role-consent]").check();
    await form.locator("[data-human-role-submit]").click();
    await expect(page.locator("[data-human-role-invalid]")).toContainText("pas ouvert au Canada");
    await expect(page.locator("[data-human-role-sent]")).toHaveCount(0);
  });

  test("a complete application from a developing country is sent", async ({ page }) => {
    await page.goto("devenir-relecteur/");
    const form = page.locator("[data-human-role-form]");
    await expect(form.locator("[data-human-role-name]")).toHaveValue("Marie Tremblay");
    await form.locator("[data-human-role-country]").fill("Sénégal");
    await form.locator("[data-human-role-languages]").fill("Français, wolof");
    await form.locator("[data-human-role-adult]").check();
    await form.locator("[data-human-role-developing]").check();
    await form.locator("[data-human-role-rule-box]").check();
    await form.locator("[data-human-role-consent]").check();
    await form.locator("[data-human-role-submit]").click();
    await expect(page.locator("[data-human-role-sent]")).toContainText("Indiana Lane");
  });
});

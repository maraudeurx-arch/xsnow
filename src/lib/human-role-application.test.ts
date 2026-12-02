import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { IDEA_TEXT_MAX } from "./ideas.ts";
import { parseIdeaInboxInput } from "./idea-inbox.ts";
import { en } from "./i18n/en.ts";
import { es } from "./i18n/es.ts";
import { fr } from "./i18n/fr.ts";
import {
  emptyHumanRoleForm,
  HUMAN_ROLE_PATH,
  HUMAN_ROLE_TAG,
  humanRoleInboxText,
  humanRoleIssues,
} from "./human-role-application.ts";

const okBase = {
  ...emptyHumanRoleForm(),
  name: "Amina Diallo",
  email: "amina@example.com",
  country: "Sénégal",
  languages: "FR, wolof",
  motivation: "Je relis déjà des documents.",
  adult: true,
  developing: true,
  roleRule: true,
  consent: true,
};

describe("human-role applications (reviewer and video verifier)", () => {
  it("requires contact, country, languages and the four agreements", () => {
    assert.deepEqual(humanRoleIssues(emptyHumanRoleForm()), [
      "name",
      "email",
      "country",
      "languages",
      "adult",
      "developing",
      "roleRule",
      "consent",
    ]);
    assert.deepEqual(humanRoleIssues(okBase), []);
  });

  it("refuses Canada, the United States and Europe even when the boxes are ticked", () => {
    for (const country of ["Canada", "États-Unis", "France", "Allemagne", "United Kingdom"]) {
      const issues = humanRoleIssues({ ...okBase, country });
      assert.deepEqual(issues, ["countryBlocked"], country);
    }
  });

  it("flattens into a tagged idea-inbox text without name or e-mail", () => {
    for (const role of ["reviewer", "videoVerify"] as const) {
      const text = humanRoleInboxText(role, {
        ...okBase,
        country: "Kenya\n",
        languages: "EN | swahili",
        motivation: "x".repeat(2000),
      });
      assert.ok(text.startsWith(HUMAN_ROLE_TAG[role]));
      assert.ok(text.length <= IDEA_TEXT_MAX);
      assert.match(text, /Pays: Kenya \|/);
      assert.doesNotMatch(text, /Amina|example\.com/i);
      const parsed = parseIdeaInboxInput({ id: "r1", text, city: "Nairobi", opcId: "", email: "a@b.c" });
      assert.ok(parsed);
      assert.equal(parsed.text, text);
      assert.equal("email" in parsed, false);
    }
  });

  it("copy: titles, human-review rule, no income promise, no « jumeau » in the video-verifier title", () => {
    assert.equal(fr.earnNow.reviewer.cta, "Devenir relecteur");
    assert.equal(en.earnNow.reviewer.cta, "Become a reviewer");
    assert.equal(es.earnNow.reviewer.cta, "Ser revisor(a)");
    assert.equal(fr.earnNow.videoVerify.cta, "Vérifier les vidéos");
    assert.equal(en.earnNow.videoVerify.cta, "Verify videos");
    assert.equal(es.earnNow.videoVerify.cta, "Verificar videos");
    assert.equal(HUMAN_ROLE_PATH.reviewer, "/devenir-relecteur");
    assert.equal(HUMAN_ROLE_PATH.videoVerify, "/verifier-videos");

    for (const m of [fr, en, es]) {
      const reviewer = m.earnNow.reviewer;
      const video = m.earnNow.videoVerify;
      assert.ok(reviewer.doesList.length >= 3);
      assert.ok(reviewer.neverList.length >= 3);
      assert.ok(reviewer.stepsList.length >= 5);
      assert.ok(video.doesList.length >= 3);
      assert.ok(video.neverList.length >= 3);
      assert.ok(video.stepsList.length >= 5);
      assert.ok(reviewer.videoPlaceholder.length > 5);
      assert.ok(video.videoPlaceholder.length > 5);
      assert.ok(reviewer.visualAlt.length > 10);
      assert.ok(video.visualAlt.length > 10);
      const pack = JSON.stringify({ reviewer, video, features: { a: m.features.devenirRelecteur, b: m.features.verifierVideos } });
      assert.doesNotMatch(pack, /[$€]|\bUSD\b|\bCAD\b|revenu garanti|income is guaranteed|ingreso garantizado|promesse de revenu|guaranteed income|aucun revenu n.est garanti|no income is guaranteed|no garantiza ningún ingreso/i);
      assert.match(reviewer.humanRule, /humain|human|humano/i);
      assert.match(reviewer.approval, /Indiana/);
      assert.match(video.approval, /Indiana/);
      assert.match(reviewer.eligibility, /Canad/);
      assert.match(video.eligibility, /Canad/);
    }

    assert.match(fr.earnNow.reviewer.humanRule, /relu par un humain/);
    assert.match(fr.earnNow.reviewer.humanRule, /Une IA ne signe jamais comme humain/);
    assert.match(fr.earnNow.reviewer.humanRule, /fondateur/);
    assert.match(fr.earnNow.reviewer.humanRule, /Afrique/);
    assert.doesNotMatch(fr.earnNow.videoVerify.lead, /jumeau/i);
    assert.doesNotMatch(en.earnNow.videoVerify.lead, /twin/i);
    assert.doesNotMatch(es.earnNow.videoVerify.lead, /gemelo/i);
    assert.match(fr.earnNow.reviewer.approval, /identité/);
    assert.match(en.earnNow.reviewer.approval, /identity/);
    assert.match(es.earnNow.reviewer.approval, /identidad/);
    for (const m of [fr, en, es]) {
      assert.match(m.earnNow.videoVerify.approval, /identit|identidad/i);
      assert.match(m.earnNow.reviewer.roleRule, /identit|identidad/i);
      assert.match(m.earnNow.videoVerify.roleRule, /identit|identidad/i);
      assert.match(m.earnNow.videoVerify.doesList.join(" "), /YouTube/);
    }
    assert.match(fr.earnNow.videoVerify.lead, /Vidéo générée par l.IA/);
    assert.match(fr.earnNow.videoVerify.doesList.join(" "), /fidélité|consentement|Vidéo générée par l.IA/);

    const videoTitles = [
      fr.earnNow.videoVerify.cta,
      fr.earnNow.videoVerify.title,
      fr.features.verifierVideos.title,
      en.earnNow.videoVerify.cta,
      en.earnNow.videoVerify.title,
      en.features.verifierVideos.title,
      es.earnNow.videoVerify.cta,
      es.earnNow.videoVerify.title,
      es.features.verifierVideos.title,
    ].join(" | ");
    assert.doesNotMatch(videoTitles, /jumeau|twin|gemelo/i);
  });
});

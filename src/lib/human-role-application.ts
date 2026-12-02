/**
 * Application forms for « Devenir relecteur » and « Vérifier les vidéos ».
 *
 * Routing reuses the two existing owner-inbox channels, like « Vendre mes idées »:
 * - the application itself goes to the Vos idées inbox as a short tagged text
 *   (no name, no e-mail — that channel redacts them);
 * - the applicant's name and e-mail, covered by the consent box, reach the
 *   team through the register notice so Indiana can reply.
 *
 * No payment, no promised income, no invented legal contract.
 */
import { IDEA_TEXT_MAX } from "./ideas.ts";
import { recruitmentCountryDecision } from "./recruitment-region.ts";

export const HUMAN_ROLE_IDS = ["reviewer", "videoVerify"] as const;
export type HumanRoleId = (typeof HUMAN_ROLE_IDS)[number];

export const HUMAN_ROLE_TAG: Record<HumanRoleId, string> = {
  reviewer: "[Relecteur]",
  videoVerify: "[Verifier les videos]",
};

export const HUMAN_ROLE_PATH: Record<HumanRoleId, string> = {
  reviewer: "/devenir-relecteur",
  videoVerify: "/verifier-videos",
};

export const HUMAN_ROLE_FIELD_MAX = 120;
export const HUMAN_ROLE_MOTIVATION_MAX = 300;
export const HUMAN_ROLE_NAME_MAX = 40;
export const HUMAN_ROLE_EMAIL_MAX = 60;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type HumanRoleForm = {
  name: string;
  email: string;
  country: string;
  languages: string;
  motivation: string;
  adult: boolean;
  developing: boolean;
  roleRule: boolean;
  consent: boolean;
};

export function emptyHumanRoleForm(): HumanRoleForm {
  return {
    name: "",
    email: "",
    country: "",
    languages: "",
    motivation: "",
    adult: false,
    developing: false,
    roleRule: false,
    consent: false,
  };
}

export function clipHumanRoleField(value: unknown, max = HUMAN_ROLE_FIELD_MAX) {
  return String(value ?? "")
    .replace(/[\r\n\t|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export type HumanRoleIssue =
  | "name"
  | "email"
  | "country"
  | "countryBlocked"
  | "languages"
  | "adult"
  | "developing"
  | "roleRule"
  | "consent";

export function humanRoleIssues(form: HumanRoleForm): HumanRoleIssue[] {
  const issues: HumanRoleIssue[] = [];
  if (clipHumanRoleField(form.name, HUMAN_ROLE_NAME_MAX).length < 2) issues.push("name");
  if (!EMAIL_RE.test(clipHumanRoleField(form.email, HUMAN_ROLE_EMAIL_MAX))) issues.push("email");
  const country = recruitmentCountryDecision(form.country);
  if (country.blocked && country.reason === "empty") issues.push("country");
  if (country.blocked && country.reason === "blocked") issues.push("countryBlocked");
  if (clipHumanRoleField(form.languages).length < 2) issues.push("languages");
  if (form.adult !== true) issues.push("adult");
  if (form.developing !== true) issues.push("developing");
  if (form.roleRule !== true) issues.push("roleRule");
  if (form.consent !== true) issues.push("consent");
  return issues;
}

/** Flatten an application into the idea-inbox text (≤ IDEA_TEXT_MAX). No PII. */
export function humanRoleInboxText(role: HumanRoleId, form: HumanRoleForm): string {
  const parts = [
    HUMAN_ROLE_TAG[role],
    `Pays: ${clipHumanRoleField(form.country, 60)}`,
    `Langues: ${clipHumanRoleField(form.languages, 80)}`,
    "18+: oui",
    "Pays en developpement: oui",
  ];
  const motivation = clipHumanRoleField(form.motivation, HUMAN_ROLE_MOTIVATION_MAX);
  if (motivation) parts.push(`Motivation: ${motivation}`);
  return parts.join(" | ").slice(0, IDEA_TEXT_MAX);
}

/** Empty until the ~1 minute intro video is ready (same pattern as the install wall). */
export const HUMAN_ROLE_INTRO_VIDEO_URL: Record<HumanRoleId, string> = {
  reviewer: "",
  videoVerify: "",
};

export const HUMAN_ROLE_VISUAL: Record<HumanRoleId, string> = {
  reviewer: "/support/relecteurs.svg",
  videoVerify: "/support/verifier-videos.svg",
};

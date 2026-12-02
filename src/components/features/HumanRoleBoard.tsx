"use client";

import { useState, type FormEvent } from "react";
import { postIdeaToInbox, postRegisterNotice, type IdeaInboxPostResult } from "@/lib/idea-inbox";
import {
  emptyHumanRoleForm,
  HUMAN_ROLE_EMAIL_MAX,
  HUMAN_ROLE_FIELD_MAX,
  HUMAN_ROLE_INTRO_VIDEO_URL,
  HUMAN_ROLE_MOTIVATION_MAX,
  HUMAN_ROLE_NAME_MAX,
  HUMAN_ROLE_VISUAL,
  humanRoleInboxText,
  humanRoleIssues,
  type HumanRoleForm,
  type HumanRoleId,
} from "@/lib/human-role-application";
import { useI18n } from "@/lib/i18n/locale";
import { assetUrl } from "@/lib/paths";
import { usePlace } from "@/lib/place";
import { useLocalProfile } from "@/lib/useLocalProfile";

const inputClass =
  "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-normal text-slate-900";
const buttonClass =
  "tap inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-slate-900 px-3.5 text-[15px] font-extrabold text-white disabled:opacity-50";
const sectionLeadClass = "text-sm leading-snug text-slate-700";

export function HumanRoleBoard({ role }: { role: HumanRoleId }) {
  const { m } = useI18n();
  const copy = role === "reviewer" ? m.earnNow.reviewer : m.earnNow.videoVerify;
  const { city } = usePlace();
  const [profile] = useLocalProfile();
  const [form, setForm] = useState<HumanRoleForm>(() => {
    const base = emptyHumanRoleForm();
    if (profile) {
      const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
      if (name) base.name = name.slice(0, HUMAN_ROLE_NAME_MAX);
      if (profile.email) base.email = profile.email.slice(0, HUMAN_ROLE_EMAIL_MAX);
    }
    return base;
  });
  const [state, setState] = useState<"idle" | "invalid" | "sending" | IdeaInboxPostResult>("idle");
  const videoUrl = HUMAN_ROLE_INTRO_VIDEO_URL[role];
  const issues = state === "invalid" ? humanRoleIssues(form) : [];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    if (humanRoleIssues(form).length) {
      setState("invalid");
      return;
    }
    setState("sending");
    void postRegisterNotice({
      firstName: form.name.trim().split(/\s+/)[0] ?? "",
      opcId: profile?.id || "",
      email: form.email.trim(),
      city: city || "",
    });
    const result = await postIdeaToInbox({
      id: `${role}-${Date.now().toString(36)}`,
      text: humanRoleInboxText(role, form),
      city: city || "",
      opcId: profile?.id || "",
    });
    setState(result);
  }

  const patch = (key: keyof HumanRoleForm, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="grid gap-3 text-left" data-human-role={role}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={assetUrl(HUMAN_ROLE_VISUAL[role])}
        alt={copy.visualAlt}
        width={800}
        height={420}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50"
        data-human-role-visual
      />

      <div
        className="rounded-2xl border border-dashed border-slate-300 bg-white p-3 text-center"
        data-human-role-intro-video
      >
        {videoUrl ? (
          <video controls playsInline src={videoUrl} className="w-full rounded-xl" />
        ) : (
          <p className="text-[13px] font-bold text-slate-600">🎬 {copy.videoPlaceholder}</p>
        )}
      </div>

      <p className={sectionLeadClass}>{copy.lead}</p>
      <p className="rounded-2xl border border-amber-100 bg-amber-50 px-3 py-2.5 text-sm leading-snug text-amber-950" data-human-role-eligibility>
        {copy.eligibility}
      </p>
      <p className={sectionLeadClass} data-human-role-approval>
        {copy.approval}
      </p>
      <p className="rounded-2xl border border-sky-100 bg-sky-50 px-3 py-2.5 text-sm leading-snug text-slate-800" data-human-role-rule>
        {copy.humanRule}
      </p>

      <h3 className="text-[15px] font-extrabold text-slate-900">{copy.doesTitle}</h3>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        {copy.doesList.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3 className="text-[15px] font-extrabold text-slate-900">{copy.neverTitle}</h3>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        {copy.neverList.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3 className="text-[15px] font-extrabold text-slate-900">{copy.stepsTitle}</h3>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700" data-human-role-steps>
        {copy.stepsList.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>

      {state === "sent" ? (
        <p className="rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-900" data-human-role-sent role="status">
          {copy.sent}
        </p>
      ) : (
        <form className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-3" onSubmit={(event) => void onSubmit(event)} data-human-role-form noValidate>
          <h3 className="text-[15px] font-extrabold text-slate-900">{copy.formTitle}</h3>
          <label className="grid gap-1 text-[13px] font-bold text-slate-800">
            {copy.name}
            <input className={inputClass} value={form.name} maxLength={HUMAN_ROLE_NAME_MAX} autoComplete="name" onChange={(e) => patch("name", e.target.value)} data-human-role-name />
          </label>
          <label className="grid gap-1 text-[13px] font-bold text-slate-800">
            {copy.email}
            <input className={inputClass} type="email" inputMode="email" value={form.email} maxLength={HUMAN_ROLE_EMAIL_MAX} autoComplete="email" onChange={(e) => patch("email", e.target.value)} data-human-role-email />
          </label>
          <label className="grid gap-1 text-[13px] font-bold text-slate-800">
            {copy.country}
            <input className={inputClass} value={form.country} maxLength={HUMAN_ROLE_FIELD_MAX} autoComplete="country-name" onChange={(e) => patch("country", e.target.value)} data-human-role-country />
          </label>
          <label className="grid gap-1 text-[13px] font-bold text-slate-800">
            {copy.languages}
            <input className={inputClass} value={form.languages} maxLength={HUMAN_ROLE_FIELD_MAX} onChange={(e) => patch("languages", e.target.value)} data-human-role-languages />
          </label>
          <label className="grid gap-1 text-[13px] font-bold text-slate-800">
            {copy.motivation}
            <textarea className={`${inputClass} min-h-24 py-2`} value={form.motivation} maxLength={HUMAN_ROLE_MOTIVATION_MAX} onChange={(e) => patch("motivation", e.target.value)} data-human-role-motivation />
          </label>
          <label className="flex items-start gap-2 text-[13px] leading-snug text-slate-800">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={form.adult} onChange={(e) => patch("adult", e.target.checked)} data-human-role-adult />
            <span>{copy.adult}</span>
          </label>
          <label className="flex items-start gap-2 text-[13px] leading-snug text-slate-800">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={form.developing} onChange={(e) => patch("developing", e.target.checked)} data-human-role-developing />
            <span>{copy.developing}</span>
          </label>
          <label className="flex items-start gap-2 text-[13px] leading-snug text-slate-800">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={form.roleRule} onChange={(e) => patch("roleRule", e.target.checked)} data-human-role-rule-box />
            <span>{copy.roleRule}</span>
          </label>
          <label className="flex items-start gap-2 text-[13px] leading-snug text-slate-800">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={form.consent} onChange={(e) => patch("consent", e.target.checked)} data-human-role-consent />
            <span>{copy.consent}</span>
          </label>
          {state === "invalid" ? (
            <p role="alert" className="text-sm font-bold text-rose-800" data-human-role-invalid>
              {issues.includes("countryBlocked") ? copy.countryBlocked : copy.invalid}
            </p>
          ) : null}
          {state === "failed" ? (
            <p role="alert" className="text-sm font-bold text-rose-800" data-human-role-failed>
              {copy.failed}
            </p>
          ) : null}
          <button type="submit" className={buttonClass} disabled={state === "sending"} data-human-role-submit>
            {state === "sending" ? copy.sending : copy.submit}
          </button>
        </form>
      )}
    </div>
  );
}

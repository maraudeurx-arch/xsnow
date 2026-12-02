"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import {
  TUTORAT_LEARN_LANGUAGES,
  type TutoratLearnLanguage,
} from "@/lib/tutorat-languages";
import { useI18n } from "@/lib/i18n/locale";
import { ProjectLeadDialog } from "@/components/features/ProjectLeadDialog";
import { IdeaSaleDialog } from "@/components/features/IdeaSaleDialog";
import { PERSONA_COLLECTION_ENABLED } from "@/lib/persona-deposit";

const ctaClass =
  "tap inline-flex min-h-12 w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 text-left text-[15px] font-bold text-slate-900 shadow-[0_8px_20px_rgba(15,23,42,0.05)]";

const sectionTitleClass =
  "text-left text-lg font-extrabold tracking-tight text-slate-900";

const sectionLeadClass = "text-left text-sm leading-snug text-slate-600";

export function EarnNowBoard() {
  const { m } = useI18n();
  const copy = m.earnNow;
  const [tutoratLang, setTutoratLang] = useState<TutoratLearnLanguage | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadKey, setLeadKey] = useState(0);
  const [ideaSaleOpen, setIdeaSaleOpen] = useState(false);
  const [ideaSaleKey, setIdeaSaleKey] = useState(0);
  const titleId = useId();
  const supportCtaRef = useRef<HTMLButtonElement | null>(null);
  const supportCloseRef = useRef<HTMLButtonElement | null>(null);
  const supportWasOpen = useRef(false);

  // a11y: move focus into the modal dialog, and give it back to the CTA on close.
  useEffect(() => {
    if (supportOpen) {
      supportWasOpen.current = true;
      supportCloseRef.current?.focus();
    } else if (supportWasOpen.current) {
      supportWasOpen.current = false;
      supportCtaRef.current?.focus();
    }
  }, [supportOpen]);

  useEffect(() => {
    if (!supportOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSupportOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [supportOpen]);

  return (
    <div className="grid gap-3">
      <section className="grid gap-1.5" aria-labelledby="earn-online-title">
        <h2 id="earn-online-title" className={sectionTitleClass}>
          {copy.onlineWorkTitle}
        </h2>
        {copy.onlineWorkLead ? (
          <p className={sectionLeadClass}>{copy.onlineWorkLead}</p>
        ) : null}
        {tutoratLang ? (
          <div
            className="grid gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-left"
            data-earn-tutorat-soon
            role="status"
          >
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-bold text-slate-900">
              <span>{copy.tutoratLanguages[tutoratLang]}</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-900">
                {copy.tutoratLanguages.soonBadge}
              </span>
            </p>
            <p className={sectionLeadClass}>
              {tutoratLang === "asl"
                ? copy.tutoratLanguages.aslSoonBody
                : copy.tutoratLanguages.soonBody}
            </p>
            <button
              type="button"
              className={ctaClass}
              data-earn-tutorat-back
              onClick={() => setTutoratLang(null)}
            >
              {copy.tutoratLanguages.back}
            </button>
          </div>
        ) : (
          TUTORAT_LEARN_LANGUAGES.map((id) => (
            <button
              key={id}
              type="button"
              className={ctaClass}
              data-earn-tutorat-lang={id}
              onClick={() => setTutoratLang(id)}
            >
              {copy.tutoratLanguages[id]}
            </button>
          ))
        )}
      </section>

      <section className="grid gap-1.5" aria-labelledby="earn-support-title">
        <h2 id="earn-support-title" className={sectionTitleClass}>
          {copy.supportTitle}
        </h2>
        {copy.supportLead ? (
          <p className={sectionLeadClass}>{copy.supportLead}</p>
        ) : null}
        <button
          type="button"
          ref={supportCtaRef}
          className={ctaClass}
          data-earn-support-cta
          onClick={() => setSupportOpen(true)}
        >
          {copy.supportCta}
        </button>
        <button
          type="button"
          className={ctaClass}
          data-earn-project-lead-cta
          onClick={() => { setLeadKey((k) => k + 1); setLeadOpen(true); }}
        >
          {copy.projectLead.cta}
        </button>
        <button
          type="button"
          className={ctaClass}
          data-earn-idea-sale-cta
          onClick={() => { setIdeaSaleKey((k) => k + 1); setIdeaSaleOpen(true); }}
        >
          {copy.ideaSale.cta}
        </button>
        {PERSONA_COLLECTION_ENABLED ? (
          <Link href="/monetise/" className={ctaClass} data-earn-persona-cta>
            {copy.personaMonetise.cta}
          </Link>
        ) : (
          // Collection OFF until Indiana Lane (IA) validates the consent
          // text: sober « En préparation » state, not a link (07/11/2026).
          <div className={ctaClass} data-earn-persona-cta data-persona-disabled aria-disabled="true">
            <span>{copy.personaMonetise.cta}</span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-900">
              {copy.personaMonetise.preparingTitle}
            </span>
          </div>
        )}
        <Link href="/arbitrage/" className={ctaClass} data-earn-arbiter-cta>
          {copy.arbiterCta}
        </Link>
        <Link href="/devenir-relecteur/" className={ctaClass} data-earn-reviewer-cta>
          {copy.reviewer.cta}
        </Link>
        <Link href="/verifier-videos/" className={ctaClass} data-earn-video-verify-cta>
          {copy.videoVerify.cta}
        </Link>
      </section>

      {copy.disclaimer ? (
        <p
          data-earn-disclaimer
          className="rounded-2xl border border-sky-100 bg-sky-50 px-3 py-2.5 text-left text-sm leading-snug text-slate-700"
        >
          {copy.disclaimer}
        </p>
      ) : null}

      {leadOpen ? <ProjectLeadDialog key={leadKey} onClose={() => setLeadOpen(false)} /> : null}

      {ideaSaleOpen ? <IdeaSaleDialog key={ideaSaleKey} onClose={() => setIdeaSaleOpen(false)} /> : null}

      {supportOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center"
          onClick={() => setSupportOpen(false)}
        >
          <section
            className="opc-glass-menu w-full max-w-md rounded-2xl p-4 text-left"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-earn-support-dialog
            onClick={(event) => event.stopPropagation()}
          >
            <p id={titleId} className="text-[14px] font-extrabold tracking-wide text-snow">
              {copy.supportDialogTitle}
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-snow/90">
              {copy.supportDialogBody}
            </p>
            <button
              ref={supportCloseRef}
              type="button"
              className={`${ctaClass} mt-4`}
              data-earn-support-close
              onClick={() => setSupportOpen(false)}
            >
              {copy.supportDialogClose}
            </button>
          </section>
        </div>
      ) : null}
    </div>
  );
}

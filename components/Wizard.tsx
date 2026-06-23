"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Answers, Section, SubmissionPayload } from "@/lib/types";
import { Confidence, Field } from "./Fields";
import LivePreview from "./LivePreview";

interface WizardProps {
  part: SubmissionPayload["part"];
  title: string;
  subtitle: string;
  sections: Section[];
  /** where to send the user after a successful submit */
  nextHref?: string;
  nextLabel?: string;
}

interface Respondent {
  respondentName: string;
  respondentRole: string;
  company: string;
}

export default function Wizard({ part, title, subtitle, sections, nextHref, nextLabel }: WizardProps) {
  const storageKey = `sgq:${part}`;
  const totalSteps = sections.length + 1; // +1 for the intro/respondent step
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [respondent, setRespondent] = useState<Respondent>({ respondentName: "", respondentRole: "", company: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Restore saved progress. Hydration must run in an effect (not lazy initial
  // state) so the SSR and first client render match; localStorage is not
  // available during SSR.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from storage
        setAnswers(saved.answers ?? {});
        setRespondent({ ...{ respondentName: "", respondentRole: "", company: "" }, ...(saved.respondent ?? {}) });
        setStep(saved.step ?? 0);
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, [storageKey]);

  // Persist progress.
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(storageKey, JSON.stringify({ answers, respondent, step }));
  }, [answers, respondent, step, loaded, storageKey]);

  const progress = useMemo(() => Math.round((step / totalSteps) * 100), [step, totalSteps]);

  const setAnswer = (id: string, value: Answers[string]) =>
    setAnswers((prev) => ({ ...prev, [id]: value }));

  const isIntro = step === 0;
  const section = isIntro ? null : sections[step - 1];

  const missingRequired = useMemo(() => {
    if (!section) return [];
    return section.questions
      .filter((q) => q.required)
      .filter((q) => {
        const v = answers[q.id];
        if (Array.isArray(v)) return v.length === 0;
        return v === undefined || v === "";
      })
      .map((q) => q.id);
  }, [section, answers]);

  const canAdvance = isIntro
    ? respondent.respondentName.trim().length > 0
    : missingRequired.length === 0;

  const next = () => setStep((s) => Math.min(s + 1, totalSteps - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const isLastSection = step === totalSteps - 1;

  async function submit() {
    setStatus("submitting");
    setErrorMsg("");
    const payload: SubmissionPayload = {
      part,
      submissionId: `${part}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      ...respondent,
      answers,
    };
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data?.error ? `${data.error}${data.detail ? `: ${JSON.stringify(data.detail)}` : ""}` : "Submission failed");
        return;
      }
      // Persist answers for Part 3 brief generation before clearing wizard state.
      if (part === "questionnaire") {
        localStorage.setItem(
          "sgq:brief-ready",
          JSON.stringify({ answers, respondent, submissionId: data.submissionId ?? payload.submissionId }),
        );
      }
      localStorage.removeItem(storageKey);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setErrorMsg(String(err));
    }
  }

  if (status === "done") {
    return (
      <div className="mx-auto max-w-5xl py-20 text-center">
        <div className="mb-4 text-5xl">✅</div>
        <h1 className="text-2xl font-bold text-slate-900">Responses recorded</h1>
        <p className="mt-2 text-slate-600">
          Your answers for <strong>{title}</strong> were saved to the shared sheet. Thank you, {respondent.respondentName}.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          {nextHref && (
            <Link href={nextHref} className="btn-primary">
              {nextLabel ?? "Continue"}
            </Link>
          )}
          <Link href="/" className="btn-ghost">
            Back to start
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      {/* LEFT: form column */}
      <div>
      {/* Header + progress */}
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{title}</p>
        <p className="text-sm text-slate-500">{subtitle}</p>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-gradient-to-r from-indigo-700 via-indigo-600 to-spray-400 transition-all" style={{ width: `${Math.max(progress, 4)}%` }} />
        </div>
        <p className="mt-1 text-right text-xs text-slate-400">
          Step {step + 1} of {totalSteps}
        </p>
      </div>

      {isIntro ? (
        <div className="max-w-xl space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Before we begin</h2>
            <p className="mt-1 text-slate-600">Tell us who&apos;s completing this so we can attribute the responses.</p>
          </div>
          <label className="block">
            <span className="label">Your name *</span>
            <input className="input" value={respondent.respondentName} onChange={(e) => setRespondent({ ...respondent, respondentName: e.target.value })} />
          </label>
          <label className="block">
            <span className="label">Name of website this questionnaire is for</span>
            <input className="input" placeholder="e.g. weballaboutdoors.com" value={respondent.company} onChange={(e) => setRespondent({ ...respondent, company: e.target.value })} />
          </label>
        </div>
      ) : (
        section && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
            {section.description && <p className="mt-1 text-slate-600">{section.description}</p>}
            <div className="mt-6 space-y-10">
              {section.questions.map((q) => {
                const isWide = ["image-choice", "palette-choice", "font-choice", "personality-pair", "palette-generator"].includes(q.type);
                return (
                  <div key={q.id}>
                    <label className="label">
                      {q.label}
                      {q.required && <span className="text-rose-500"> *</span>}
                    </label>
                    {q.help && <p className="mb-2 text-sm text-slate-500">{q.help}</p>}
                    <div className={isWide ? "" : "max-w-2xl"}>
                      <Field question={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} answers={answers} />
                    </div>
                  </div>
                );
              })}
            </div>
            {section.includeConfidence && (
              <Confidence value={answers[`confidence_${section.id}`] as string} onChange={(v) => setAnswer(`confidence_${section.id}`, v)} />
            )}
          </div>
        )
      )}

      {/* Footer nav */}
      <div className="mt-10 flex items-center justify-between">
        <button type="button" onClick={back} disabled={step === 0} className="btn-ghost disabled:opacity-40">
          ← Back
        </button>

        {!canAdvance && !isIntro && missingRequired.length > 0 && (
          <span className="text-sm text-rose-500">Please answer the required question(s).</span>
        )}

        {isLastSection ? (
          <button type="button" onClick={submit} disabled={!canAdvance || status === "submitting"} className="btn-primary disabled:opacity-50">
            {status === "submitting" ? "Submitting…" : "Submit responses"}
          </button>
        ) : (
          <button type="button" onClick={next} disabled={!canAdvance} className="btn-primary disabled:opacity-50">
            Next →
          </button>
        )}
      </div>

      {status === "error" && (
        <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          Something went wrong: {errorMsg}
        </p>
      )}
      </div>

      {/* RIGHT: live preview (desktop only) */}
      <div className="mt-10 hidden lg:mt-0 lg:block">
        <div className="sticky top-8">
          <LivePreview answers={answers} company={respondent.company} />
        </div>
      </div>
    </div>
  );
}

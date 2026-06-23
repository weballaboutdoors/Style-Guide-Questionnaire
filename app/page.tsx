import Link from "next/link";

const parts = [
  {
    href: "/questionnaire",
    step: "Part 1",
    title: "Executive Questionnaire",
    desc: "A guided discovery covering goals, brand personality, visual style, color, typography, and creative vision.",
    time: "~15 min",
    cta: "Start the questionnaire",
  },
  {
    href: "/brief",
    step: "Part 2",
    title: "AI Style Guide & Creative Brief",
    desc: "Turn every response into a recommended color palette, typography system, brand personality, and full design direction, ready to hand to a designer.",
    time: "Instant",
    cta: "View the brief",
  },
];

const stats = [
  { value: "10", label: "Sections" },
  { value: "~15 min", label: "To complete" },
  { value: "AI-written", label: "Creative brief" },
  { value: "Cursor-ready", label: "Prompt output" },
];

const steps = [
  {
    n: "1",
    title: "Answer visually",
    desc: "Image-choice cards, live palette generator, and font previews. No jargon, just decisions.",
  },
  {
    n: "2",
    title: "AI generates the brief",
    desc: "Claude turns your answers into a full style guide: colors, typography, personality, and strategy.",
  },
  {
    n: "3",
    title: "Build with a head start",
    desc: "Download a structured Cursor prompt with design tokens, Tailwind config, and page specs. It gives your build a strong foundation. The real work still happens in code, but the decisions are already made.",
  },
];

export default function Home() {
  return (
    <div className="relative">
      {/* Gradient wash behind the hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-br from-indigo-50 via-indigo-100/60 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-16">

        {/* ── Hero ───────────────────────────────────────────────────── */}
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Website Brand &amp; Style Discovery
          </h1>
          <p className="mt-5 text-xl leading-relaxed text-slate-600">
            A structured, executive-level process that captures what leadership
            actually wants, then turns it into a complete website style guide
            and creative brief. A website isn&apos;t a design project; it&apos;s a
            business project.
          </p>
        </div>

        {/* ── Stats bar ─────────────────────────────────────────────── */}
        <div className="mt-10 flex flex-wrap gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm"
            >
              <span className="text-lg font-bold text-indigo-600">{s.value}</span>
              <span className="text-sm text-slate-500">{s.label}</span>
            </div>
          ))}
        </div>

        {/* ── Part cards ────────────────────────────────────────────── */}
        <div className="mt-14 grid max-w-5xl gap-8 md:grid-cols-2">
          {parts.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-300 hover:shadow-lg"
            >
              {/* Teal/navy gradient header strip */}
              <div className="flex items-center justify-between bg-gradient-to-r from-indigo-500 to-indigo-700 px-7 py-5">
                <span className="text-sm font-bold uppercase tracking-widest text-indigo-200">
                  {p.step}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  {p.time}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h2 className="text-2xl font-bold text-slate-900">{p.title}</h2>
                <p className="mt-3 flex-1 text-base leading-relaxed text-slate-600">
                  {p.desc}
                </p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 group-hover:underline">
                  {p.cta}
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5 10a.75.75 0 01.75-.75h6.638L10.23 7.29a.75.75 0 111.04-1.08l3.5 3.25a.75.75 0 010 1.08l-3.5 3.25a.75.75 0 11-1.04-1.08l2.158-1.96H5.75A.75.75 0 015 10z" clipRule="evenodd" />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* ── How it works ──────────────────────────────────────────── */}
        <div className="mt-20 max-w-5xl">
          <p className="mb-8 text-xs font-semibold uppercase tracking-widest text-slate-400">
            How it works
          </p>
          <div className="grid gap-6 sm:grid-cols-3">
            {steps.map((s, i) => (
              <div key={i} className="relative flex gap-4">
                {/* connector line between steps */}
                {i < steps.length - 1 && (
                  <div
                    aria-hidden
                    className="absolute left-[19px] top-10 hidden h-[calc(100%-2.5rem)] w-px bg-slate-200 sm:block"
                  />
                )}
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-sm">
                  {s.n}
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Bottom note ───────────────────────────────────────────── */}
        <div className="mt-16 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm font-semibold text-slate-800">How responses are stored</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Every submission is saved to a Postgres database and viewable on the{" "}
            <Link href="/responses" className="font-medium text-indigo-600 hover:underline">
              Responses page
            </Link>
            . Progress is saved in your browser automatically, so you can stop and resume anytime.
          </p>
        </div>

      </div>
    </div>
  );
}

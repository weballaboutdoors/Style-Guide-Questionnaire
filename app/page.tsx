import Link from "next/link";

const parts = [
  {
    href: "/questionnaire",
    step: "Part 1",
    title: "Executive Questionnaire",
    desc: "Owners & GMs answer a guided discovery covering goals, brand personality, visual style, color, typography, and creative vision.",
    time: "~15–20 min",
  },
  {
    href: "/brief",
    step: "Part 2",
    title: "AI Style Guide & Creative Brief",
    desc: "Turn every response into a recommended color palette, typography system, brand personality, and full design direction, ready to hand to a designer.",
    time: "Generated",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="max-w-5xl">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          Pre-redesign discovery
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:whitespace-nowrap sm:text-5xl">
          Website Brand &amp; Style Discovery
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          A structured, executive-level process that captures what leadership actually wants, then turns it into a complete website style guide and creative brief. A website isn&apos;t a design project; it&apos;s a business project.
        </p>
      </div>

      <div className="mt-12 grid max-w-5xl gap-8 md:grid-cols-2">
        {parts.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-9 shadow-sm transition hover:border-indigo-300 hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{p.step}</span>
              <span className="text-sm text-slate-400">{p.time}</span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold text-slate-900">{p.title}</h2>
            <p className="mt-4 flex-1 text-lg leading-relaxed text-slate-600">{p.desc}</p>
            <span className="mt-6 text-base font-semibold text-indigo-600 group-hover:underline">
              Start {p.step} →
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <p className="font-medium text-slate-800">How responses are collected</p>
        <p className="mt-1">
          Every submission is appended as a row to your shared Google Sheet. Progress is saved in your
          browser automatically, so respondents can stop and resume anytime.
        </p>
      </div>
    </div>
  );
}

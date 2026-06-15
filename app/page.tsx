import Link from "next/link";

const parts = [
  {
    href: "/questionnaire",
    step: "Part 1",
    title: "Executive Questionnaire",
    desc: "Owners & GMs answer a guided, multi-step discovery covering goals, brand, audience, visuals, color, typography, UX, and vision.",
    time: "~20–30 min",
  },
  {
    href: "/workshop",
    step: "Part 2",
    title: "Competitive Analysis Workshop",
    desc: "Map the competitive landscape, score rivals on shared criteria, and pinpoint gaps and opportunities to win.",
    time: "~15 min",
  },
  {
    href: "/brief",
    step: "Part 3",
    title: "AI Style Guide & Creative Brief",
    desc: "Turn every response into a recommended color palette, typography, brand personality, and design direction.",
    time: "Generated",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          Pre-redesign discovery
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Website Brand &amp; Style Discovery
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          A structured, executive-level process that captures what leadership actually wants,
          then turns it into a complete website style guide and creative brief. A website isn&apos;t
          a design project; it&apos;s a business project.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {parts.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{p.step}</span>
              <span className="text-xs text-slate-400">{p.time}</span>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-slate-900">{p.title}</h2>
            <p className="mt-2 flex-1 text-sm text-slate-600">{p.desc}</p>
            <span className="mt-4 text-sm font-semibold text-indigo-600 group-hover:underline">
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

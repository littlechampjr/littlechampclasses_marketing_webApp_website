"use client";

import { SectionHeading } from "@/components/home/SectionHeading";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

const bands = [
  {
    title: "Class 1–3",
    subtitle: "Strong foundations",
    points: ["Numbers, shapes and phonics through play", "Reading aloud and speaking with confidence", "Short, lively 30–40 minute sessions"],
    tone: "from-amber-400 to-orange-500",
    emoji: "🧸",
  },
  {
    title: "Class 4–5",
    subtitle: "Building basics",
    points: ["Fractions, patterns and mental maths", "Science through everyday experiments", "Grammar, writing and comprehension"],
    tone: "from-sky-400 to-indigo-500",
    emoji: "🔭",
  },
  {
    title: "Class 6–8",
    subtitle: "Concepts & confidence",
    points: ["Maths, Science, English and SST as per school", "Problem-solving and exam habits", "Olympiad-style thinking questions"],
    tone: "from-emerald-400 to-teal-600",
    emoji: "🧪",
  },
];

export function Programs() {
  const { openPicker } = useBookDemoFlow();

  return (
    <section id="programs-by-class" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            align="left"
            eyebrow="For every class"
            title="A learning path for your child's class"
            text="We match pace, examples and homework to your child's class — and move them up as they grow."
          />
          <button
            type="button"
            onClick={() => openPicker()}
            className="inline-flex h-12 shrink-0 items-center justify-center self-start rounded-full bg-slate-950 px-7 text-sm font-bold text-white transition hover:bg-slate-800 lg:self-auto"
          >
            Book a demo class →
          </button>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {bands.map((b) => (
            <article key={b.title} className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white">
              <div className={`relative flex h-28 items-end justify-between bg-gradient-to-br px-6 pb-5 ${b.tone}`}>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-white/80">{b.subtitle}</p>
                  <h3 className="font-display text-3xl font-extrabold text-white">{b.title}</h3>
                </div>
                <span className="text-5xl drop-shadow" aria-hidden>
                  {b.emoji}
                </span>
              </div>
              <ul className="space-y-3 p-6">
                {b.points.map((p) => (
                  <li key={p} className="flex gap-3 text-sm text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-600" aria-hidden>
                      ✓
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

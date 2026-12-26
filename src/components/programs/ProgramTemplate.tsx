"use client";

import Image from "next/image";
import Link from "next/link";
import { isCourseBookable } from "@/components/book-demo/courseUtils";
import { FacultyCarousel } from "@/components/home/FacultyCarousel";
import { FAQ } from "@/components/home/FAQ";
import { SectionHeading } from "@/components/home/SectionHeading";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

type ProgramTemplateProps = {
  title: string;
  eyebrow: string;
  description: string;
  bullets: string[];
  /** Slug of the live course this page sells (price, sessions and booking come from it). */
  courseSlug?: string;
  emoji?: string;
  /** What one live class looks like, minute by minute. */
  classFlow?: { minutes: string; title: string; text: string }[];
};

const DEFAULT_FLOW = [
  { minutes: "0–5", title: "Warm-up", text: "A quick question or story that gets every child talking." },
  { minutes: "5–25", title: "Learn by doing", text: "The teacher explains with visuals, then children try it live." },
  { minutes: "25–35", title: "Live quiz", text: "Quick questions on screen — everyone answers, the class sees the leaderboard." },
  { minutes: "35–45", title: "Show & tell", text: "Children raise a hand, come on stage and share what they learnt." },
];

const DEMO_STEPS = [
  { n: "1", title: "Book in a minute", text: "Pick the program and your child's class, verify your mobile number." },
  { n: "2", title: "Join the live class", text: "Open the class on the website or the app at the fixed time." },
  { n: "3", title: "Talk to our counsellor", text: "We call you after the class to share feedback and the right plan." },
];

export function ProgramTemplate({
  title,
  eyebrow,
  description,
  bullets,
  courseSlug,
  emoji = "✨",
  classFlow = DEFAULT_FLOW,
}: ProgramTemplateProps) {
  const { courses, coursesLoading, openBookForCourse, openPicker } = useBookDemoFlow();
  const course = courseSlug ? courses.find((c) => c.slug === courseSlug) ?? null : null;
  const bookable = course ? isCourseBookable(course) : false;
  const price = course && typeof course.priceRupees === "number" ? course.priceRupees : null;
  const thumb = course?.thumbnailUrl?.trim() || "";
  const sessions = course?.totalLiveSessions ?? 0;
  const highlights = (course?.marketingBullets ?? []).map((b) => String(b).trim()).filter(Boolean).slice(0, 4);

  const book = () => (course && bookable ? openBookForCourse(course) : openPicker());
  const ctaLabel = coursesLoading ? "Book a demo class" : price !== null && bookable ? `Book a demo at ₹${price}` : "Book a demo class";

  return (
    <>
      <section className="relative overflow-hidden bg-slate-950 px-4 pb-20 pt-14 text-white sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <div aria-hidden className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-400">
              <Link href="/" className="text-slate-400 hover:text-white">
                Home
              </Link>
              <span className="mx-2" aria-hidden>
                /
              </span>
              <Link href="/#programs" className="text-slate-400 hover:text-white">
                {eyebrow}
              </Link>
              <span className="mx-2" aria-hidden>
                /
              </span>
              <span className="text-slate-300" aria-current="page">
                {title}
              </span>
            </nav>
            <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.5rem]">
              <span aria-hidden className="mr-2">
                {emoji}
              </span>
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">{description}</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {bullets.map((b) => (
                <li key={b} className="flex gap-2.5 text-sm text-slate-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-[11px] font-bold text-orange-300" aria-hidden>
                    ✓
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={book}
                className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-8 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgba(249,115,22,0.9)] transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                {ctaLabel}
              </button>
              <a
                href="#class-flow"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white/10 px-8 text-base font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15 hover:text-white"
              >
                See a class plan
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[28px] bg-white/[0.06] ring-1 ring-white/10 backdrop-blur">
              <div className="relative aspect-[16/10] bg-gradient-to-br from-orange-400/30 via-slate-800 to-sky-500/20">
                {thumb ? (
                  <Image src={thumb} alt="" fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
                ) : (
                  <span aria-hidden className="absolute inset-0 flex items-center justify-center text-7xl">
                    {emoji}
                  </span>
                )}
                {price !== null && bookable ? (
                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-900 shadow">
                    Demo at ₹{price}
                  </span>
                ) : null}
              </div>
              <dl className="grid grid-cols-3 divide-x divide-white/10 text-center">
                <div className="px-3 py-4">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Classes</dt>
                  <dd className="mt-1 font-display text-lg font-extrabold">{sessions > 0 ? sessions : "Live"}</dd>
                </div>
                <div className="px-3 py-4">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">For</dt>
                  <dd className="mt-1 font-display text-lg font-extrabold">Class 1–8</dd>
                </div>
                <div className="px-3 py-4">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Each class</dt>
                  <dd className="mt-1 font-display text-lg font-extrabold">45 min</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {highlights.length > 0 ? (
        <section className="px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1180px]">
            <SectionHeading eyebrow="What's included" title="Everything in this program" />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((h) => (
                <li key={h} className="rounded-3xl border border-slate-200 bg-white p-5 text-sm font-semibold leading-relaxed text-slate-700">
                  <span aria-hidden className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    ✓
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section id="class-flow" className="scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-[1180px]">
          <SectionHeading
            eyebrow="Inside one class"
            title={
              <>
                45 minutes, <span className="text-orange-500">zero boredom</span>
              </>
            }
            text="Every live class follows a rhythm built for young attention spans."
          />
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {classFlow.map((s) => (
              <li key={s.title} className="relative rounded-3xl border border-slate-200 bg-white p-6">
                <span className="inline-flex rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">{s.minutes} min</span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-slate-950">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[32px] bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-14">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">How the demo works</p>
              <h2 className="mt-3 font-display text-[1.75rem] font-extrabold tracking-tight sm:text-[2rem]">Try it before you decide</h2>
              <p className="mt-3 text-slate-300">
                {price !== null && bookable
                  ? `The demo costs just ₹${price}. If your child doesn't enjoy it, you don't continue — simple.`
                  : "Start with a live demo class. If your child doesn't enjoy it, you don't continue — simple."}
              </p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {DEMO_STEPS.map((s) => (
                <li key={s.n} className="rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 font-display font-extrabold">{s.n}</span>
                  <h3 className="mt-4 font-display font-extrabold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <FacultyCarousel />
      <FAQ />
    </>
  );
}

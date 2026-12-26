"use client";

import Image from "next/image";
import { isCourseBookable } from "@/components/book-demo/courseUtils";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";
import { cn } from "@/lib/cn";
import { SectionHeading } from "@/components/home/SectionHeading";

const cardClassName =
  "group flex h-full w-full flex-col items-stretch overflow-hidden rounded-3xl border border-slate-200/80 bg-white text-left transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export function FeaturedPrograms() {
  const { courses, coursesLoading: loading, coursesError: loadError, openBookForCourse, openInterestForCourse } =
    useBookDemoFlow();

  return (
    <section id="programs" className="scroll-mt-24 px-4 pb-6 pt-20 sm:px-6 lg:px-8 lg:pt-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading
          eyebrow="Our programs"
          title={
            <>
              Pick a program, <span className="text-orange-500">start with a demo</span>
            </>
          }
          text="Every program begins with a low-cost live demo class, so you and your child can try it first."
        />

        {loadError ? (
          <p className="mx-auto mt-8 max-w-lg text-center text-sm text-red-600 dark:text-red-400">{loadError}</p>
        ) : null}

        {loading ? (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[460px] animate-pulse rounded-[28px] bg-slate-100"
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-dashed border-border-soft bg-surface-subtle/50 p-8 text-center">
            <p className="font-medium text-foreground">No courses available at the moment.</p>
          </div>
        ) : (
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, index) => {
              const thumb = c.thumbnailUrl?.trim() || "/courses/thumb-stories.svg";
              const rawBullets = Array.isArray(c.marketingBullets) ? c.marketingBullets : [];
              let lines = rawBullets.map((b) => String(b).trim()).filter(Boolean).slice(0, 4);
              if (lines.length === 0) {
                const a = c.liveSessionsFirst ?? 6;
                const b = c.liveSessionsSecond ?? 6;
                lines = [
                  `Program: ${a} + ${b} live sessions (${a + b} classes)`,
                  `Demo booking: ₹${c.priceRupees ?? 9}`,
                  "Small groups · IIT-trained mentors",
                  "Classes 1–8 · paced batches",
                ];
              }
              const title = (c.marketingTitle ?? c.title ?? "Course").trim();
              const canBookDemo = isCourseBookable(c);

              const price = typeof c.priceRupees === "number" ? c.priceRupees : null;
              const inner = (
                <>
                  <div className="relative aspect-[16/9] overflow-hidden bg-orange-50">
                    <Image
                      src={thumb}
                      alt=""
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      priority={index < 3}
                    />
                    {canBookDemo && price !== null ? (
                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-slate-900 shadow">
                        Demo at ₹{price}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-extrabold text-slate-950">{title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{c.description}</p>
                    <ul className="mt-5 flex flex-1 flex-col gap-2.5">
                      {lines.slice(0, 3).map((line, i) => (
                        <li key={i} className="flex gap-2.5 text-sm text-slate-700">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[11px] font-bold text-orange-600" aria-hidden>
                            ✓
                          </span>
                          <span className="leading-snug">{line}</span>
                        </li>
                      ))}
                    </ul>
                    {canBookDemo ? (
                      <span className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-sm font-bold text-white transition group-hover:bg-orange-600">
                        Book a demo class <span aria-hidden>→</span>
                      </span>
                    ) : (
                      <span className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full border border-slate-200 text-sm font-bold text-slate-600">
                        Coming soon · Notify me
                      </span>
                    )}
                  </div>
                </>
              );

              return (
                <li key={c.id}>
                  {canBookDemo ? (
                    <button
                      type="button"
                      className={cn(cardClassName, "cursor-pointer")}
                      style={{ height: "stretch" }}
                      onClick={() => openBookForCourse(c)}
                    >
                      {inner}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={cn(cardClassName, "cursor-pointer")}
                      style={{ height: "stretch" }}
                      onClick={() => openInterestForCourse(c)}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

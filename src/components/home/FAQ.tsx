"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { site } from "@/lib/site-config";
import { cn } from "@/lib/cn";

const faqs = [
  {
    q: "What subjects do you cover?",
    a: "Maths, Science, English and Social Studies for Classes 1–8, plus focused programs for spoken English and mental maths.",
  },
  {
    q: "How long are classes?",
    a: "Younger bands use shorter sessions with breaks; older bands extend gradually. Exact duration is shared after placement so it fits attention spans.",
  },
  {
    q: "Do parents need to sit in?",
    a: "For the youngest learners, a caring adult nearby helps. As children grow, independence increases while you still get clear weekly updates.",
  },
  {
    q: "What if my child misses a class?",
    a: "Every live class is recorded. Your child can watch it again with the teacher's notes from Class videos on the website or app.",
  },
  {
    q: "How do parents see progress?",
    a: "A weekly report card shows attendance, quiz accuracy, learning time and how actively your child took part in class.",
  },
  {
    q: "Can we change batches or timing?",
    a: "Yes—life happens. Reach out to support and we’ll help you find a better slot where capacity allows.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-24 lg:pt-10">
      <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[0.9fr_1.3fr]">
        <div>
          <SectionHeading
            align="left"
            eyebrow="FAQs"
            title="Questions parents ask us"
            text="Can't find your answer? Talk to our counsellor — we're happy to help."
          />
          <a
            href={`tel:+91${site.counsellorPhoneNational10}`}
            className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 pr-6 shadow-sm transition hover:border-orange-300"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl" aria-hidden>
              📞
            </span>
            <span>
              <span className="block text-xs text-slate-500">Call or WhatsApp</span>
              <span className="block font-display text-lg font-extrabold text-slate-900">{formatIndianMobileDisplay(site.counsellorPhoneNational10)}</span>
            </span>
          </a>
        </div>
        <div className="divide-y divide-slate-200 rounded-[26px] border border-slate-200 bg-white">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="px-5 sm:px-7">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="font-display text-base font-bold text-slate-900 sm:text-lg">{item.q}</span>
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg font-bold transition duration-200",
                      isOpen ? "rotate-45 bg-orange-500 text-white" : "bg-slate-100 text-slate-600",
                    )}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                <div className={cn("grid transition-[grid-template-rows] duration-200 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="pb-5 text-sm leading-relaxed text-slate-600 sm:text-base">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

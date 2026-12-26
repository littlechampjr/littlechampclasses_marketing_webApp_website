"use client";

import Link from "next/link";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

export function CTABand() {
  const { openPicker } = useBookDemoFlow();

  return (
    <section id="cta" className="px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-6 py-14 text-center sm:px-12 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/20 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-rose-500/30 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/80">Your child&apos;s first class is waiting</p>
          <h2 className="mx-auto mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            Ready to see your child shine?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/90 sm:text-lg">
            Book a live demo class today. Meet the teacher, join the class and see the difference yourself.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openPicker()}
              className="inline-flex h-14 min-w-[220px] items-center justify-center rounded-full bg-white px-8 text-base font-bold text-orange-600 shadow-[0_18px_40px_-16px_rgba(124,45,18,0.6)] transition hover:-translate-y-0.5"
            >
              Book a demo class
            </button>
            <Link
              href="/signup"
              className="inline-flex h-14 min-w-[220px] items-center justify-center rounded-full bg-slate-950/90 px-8 text-base font-bold text-white transition hover:bg-slate-950"
            >
              Create free account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

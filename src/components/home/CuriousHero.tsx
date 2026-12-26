"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchTeachersOnce } from "@/components/home/FacultyCarousel";
import type { PublicTeacher } from "@/lib/api/teachers";
import { site } from "@/lib/site-config";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

const TRUST = ["IIT & NIT mentors", "Small live batches", "Weekly report card"];

function Check() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className="h-5 w-5 text-emerald-500">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function MentorRow() {
  const [teachers, setTeachers] = useState<PublicTeacher[]>([]);
  useEffect(() => {
    let alive = true;
    fetchTeachersOnce().then((t) => alive && setTeachers(t.filter((x) => x.imageUrl).slice(0, 4)));
    return () => {
      alive = false;
    };
  }, []);
  if (teachers.length < 2) return null;
  return (
    <div className="mt-8 flex items-center gap-3">
      <div className="flex -space-x-3">
        {teachers.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={t.id}
            src={t.imageUrl}
            alt={t.name}
            className="h-11 w-11 rounded-full border-[3px] border-white bg-orange-100 object-cover object-top shadow-sm"
          />
        ))}
      </div>
      <p className="text-sm leading-snug text-slate-600">
        Taught by mentors from <span className="font-bold text-slate-900">IIT BHU & NIT Allahabad</span>
      </p>
    </div>
  );
}

export function CuriousHero() {
  const { openPicker } = useBookDemoFlow();
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1100px_520px_at_85%_-10%,rgba(251,146,60,0.22),transparent_60%),radial-gradient(800px_480px_at_-10%_30%,rgba(56,189,248,0.14),transparent_60%)]"
      />
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8 lg:pb-20 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-orange-700 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
            Live online classes · Class 1 to 8
          </span>
          <h1 className="mt-5 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-slate-950 sm:text-[2.25rem] lg:text-[2.5rem]">
            The Ultimate Playground for{" "}
            <span className="relative whitespace-nowrap text-orange-500">
              Active Brains
              <svg
                aria-hidden
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-amber-300"
              >
                <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600">
            Joyful live classes in Maths, Science and English where every child speaks, asks and
            practises — with recordings, daily challenges and a weekly report card for parents.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openPicker()}
              className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-8 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgba(249,115,22,0.9)] transition hover:-translate-y-0.5 hover:bg-orange-600"
            >
              Book a demo class
            </button>
            <Link
              href="#programs"
              className="inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-8 text-base font-bold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Explore courses
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Check />
                {t}
              </li>
            ))}
          </ul>
          <MentorRow />
        </div>

        <div className="relative mx-auto w-[calc(100%-1.5rem)] max-w-[540px] sm:w-full">
          <div aria-hidden className="absolute -inset-4 rotate-3 rounded-[44px] bg-gradient-to-br from-orange-400 to-amber-300 opacity-90" />
          <div className="relative aspect-[1/1] overflow-hidden rounded-[40px] bg-orange-50 shadow-[0_40px_80px_-30px_rgba(15,23,42,0.45)] ring-8 ring-white">
            <Image
              src={site.heroCircleImageSrc}
              alt="A child learning happily on a tablet"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 540px"
              className="object-cover"
            />
          </div>

          <div className="absolute -left-3 top-8 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur sm:-left-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-lg" aria-hidden>
              🔴
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-red-500">Live now</p>
              <p className="text-sm font-bold text-slate-900">Fractions with pizza 🍕</p>
            </div>
          </div>

          <div className="absolute -right-2 top-1/2 hidden items-center gap-2.5 rounded-2xl bg-white/95 p-3 pr-4 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur sm:flex lg:-right-8">
            <span className="text-2xl" aria-hidden>
              ✋
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">Hand raised</p>
              <p className="text-xs text-slate-500">Teacher invited you to speak</p>
            </div>
          </div>

          <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-slate-950 p-3 pr-5 text-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.7)] sm:left-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-lg" aria-hidden>
              🏆
            </span>
            <div>
              <p className="text-xs text-slate-400">Live quiz</p>
              <p className="text-sm font-bold">5 / 5 correct · Top of class!</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

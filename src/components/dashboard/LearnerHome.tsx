"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClassActions, LiveBadge, sessionPhase } from "@/components/dashboard/ClassActions";
import { useLiveStatuses } from "@/hooks/useLiveStatuses";
import { useNow } from "@/hooks/useNow";
import { fetchFunZone, type FunZone } from "@/lib/api/learn";
import type { ApiLearnerClassSession } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatClipLength } from "@/lib/format-duration";

const QUICK_LINKS = [
  { href: "/class-videos", icon: "🎬", label: "Class videos", hint: "Recordings & notes" },
  { href: "/report-card", icon: "📊", label: "Report card", hint: "This week's progress" },
  { href: "/fun-zone", icon: "🚀", label: "Fun Zone", hint: "Videos & daily challenge" },
  { href: "/tests", icon: "📝", label: "Practice tests", hint: "Quick revision" },
] as const;

const SUBJECT_EMOJI: Record<string, string> = {
  maths: "🔢",
  mathematics: "🔢",
  science: "🔬",
  english: "📖",
  evs: "🌍",
  sst: "🗺️",
  "social studies": "🗺️",
  gk: "💡",
  hindi: "✍️",
};
export const subjectEmoji = (subject: string) => SUBJECT_EMOJI[subject.trim().toLowerCase()] ?? "✨";

/** One fetch of the Fun Zone per page view, shared by the hero streak chip and the Fun strip. */
export function useFunZone(token: string) {
  const [data, setData] = useState<FunZone | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchFunZone(token).then(
      (d) => !cancelled && setData(d),
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [token]);
  return { data, failed };
}

function NextClassPanel({ token, session }: { token: string; session: ApiLearnerClassSession }) {
  const statuses = useLiveStatuses(token, [session.id]);
  const status = statuses[session.id];
  const now = useNow(1000);
  const live = sessionPhase(session, status, now) === "live";
  return (
    <div className="w-full rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/12 backdrop-blur lg:max-w-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-300">
          {live ? "Happening now" : "Your next class"}
        </p>
        {live ? <LiveBadge /> : null}
      </div>
      <div className="mt-3 flex items-start gap-3">
        <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl">
          {subjectEmoji(session.subject)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-extrabold leading-snug text-white">{session.title}</p>
          <p className="mt-0.5 truncate text-sm text-slate-300">
            {session.subject}
            {session.teacherName ? ` · ${session.teacherName}` : ""}
          </p>
          <p className="mt-1 text-sm font-semibold text-white">
            {session.dayLabel} · {session.startsAtLabel}
          </p>
        </div>
      </div>
      <div className="mt-4 [&_a]:!text-white">
        <ClassActions session={session} status={status} compact />
      </div>
    </div>
  );
}

export function LearnerHero({
  token,
  childName,
  enrolled,
  nextSession,
  streak,
  onBookDemo,
}: {
  token: string;
  childName?: string;
  enrolled: boolean;
  nextSession: ApiLearnerClassSession | null;
  streak: FunZone["streak"] | null;
  onBookDemo: () => void;
}) {
  const name = childName?.trim() || "Champ";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <section className="px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[28px] bg-[#070b1a] px-6 py-7 text-white shadow-[0_30px_80px_-40px_rgba(15,23,42,0.9)] sm:px-9 sm:py-9">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/35 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-orange-300">{greeting} 👋</p>
              {streak && streak.current > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-bold text-orange-200 ring-1 ring-orange-400/30">
                  🔥 {streak.current}-day streak
                </span>
              ) : null}
            </div>
            <h1 className="mt-1 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.5rem]">Hi {name}, ready to learn?</h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {enrolled
                ? "Your live classes, recordings and weekly progress are all in one place."
                : "Book a live demo class, then explore the Fun Zone and today's challenge."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onBookDemo}
                className="inline-flex h-11 items-center justify-center rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(249,115,22,0.9)] transition hover:bg-orange-600"
              >
                {enrolled ? "Book another demo" : "Book a demo class"}
              </button>
              <Link
                href="/fun-zone"
                className="inline-flex h-11 items-center justify-center rounded-full bg-white/10 px-6 text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15 hover:text-white"
              >
                Open Fun Zone
              </Link>
            </div>
          </div>
          {nextSession ? <NextClassPanel token={token} session={nextSession} /> : null}
        </div>
        <ul className="relative mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_LINKS.map((q) => (
            <li key={q.href}>
              <Link
                href={q.href}
                className="group flex items-center gap-2.5 rounded-2xl bg-white/[0.06] p-3 sm:gap-3 sm:p-3.5 text-white ring-1 ring-white/10 transition hover:bg-white/[0.11] hover:text-white"
              >
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-base sm:h-10 sm:w-10 sm:text-lg">
                  {q.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-tight text-white">{q.label}</span>
                  <span className="hidden truncate text-xs text-slate-400 sm:block">{q.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function StreakCard({ streak }: { streak: FunZone["streak"] }) {
  const pct = streak.minutesNeeded > 0 ? Math.min(100, Math.round((streak.minutesToday / streak.minutesNeeded) * 100)) : 0;
  return (
    <div className="flex flex-col rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50 to-amber-50 p-5">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-700">Learning streak</p>
      <p className="mt-2 font-display text-4xl font-extrabold text-slate-950">
        {streak.current}
        <span className="ml-1 text-base font-bold text-slate-500">{streak.current === 1 ? "day" : "days"} 🔥</span>
      </p>
      <p className="mt-1 text-xs font-semibold text-slate-500">Best: {streak.best} {streak.best === 1 ? "day" : "days"}</p>
      <ol className="mt-4 flex justify-between gap-1" aria-label="This week">
        {streak.week.map((d) => (
          <li key={d.ymd} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                d.active ? "bg-orange-500 text-white" : "bg-white text-slate-400 ring-1 ring-orange-100",
                d.isToday && !d.active && "ring-2 ring-orange-400",
              )}
            >
              {d.active ? "✓" : d.weekdayShort.slice(0, 1)}
            </span>
            <span className="text-[10px] font-semibold text-slate-500">{d.weekdayShort.slice(0, 2)}</span>
          </li>
        ))}
      </ol>
      <div className="mt-auto pt-4">
        <div className="h-2 overflow-hidden rounded-full bg-white">
          <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs font-semibold text-slate-600">
          {streak.activeToday
            ? "Today's goal done — great job!"
            : `${streak.minutesToday} of ${streak.minutesNeeded} minutes today to keep the streak`}
        </p>
      </div>
    </div>
  );
}

/** Streak, today's challenge and the wonder of the day: the daily reasons to come back. */
export function LearnerFunStrip({ data }: { data: FunZone | null }) {
  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-3" aria-busy>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-3xl bg-slate-100" />
        ))}
      </div>
    );
  }
  const today = data.todayChallenge;
  const wonder = data.wonderOfTheDay ?? data.bites[0] ?? null;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StreakCard streak={data.streak} />

      <div className="relative flex flex-col overflow-hidden rounded-3xl bg-[#070b1a] p-5 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-orange-500/30 blur-2xl" />
        <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-orange-300">Today&apos;s challenge</p>
        {today ? (
          <>
            <p className="relative mt-3 font-display text-xl font-extrabold leading-snug">
              {subjectEmoji(today.subject)} {today.title}
            </p>
            <p className="relative mt-1 text-sm text-slate-300">
              {today.subject} · {today.questionCount} questions · {today.durationMins} min
            </p>
            <div className="relative mt-auto pt-5">
              {today.done ? (
                <Link
                  href={today.bestAttemptId ? `/tests/attempt/${today.bestAttemptId}/result` : "/fun-zone"}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white transition hover:bg-emerald-600 hover:text-white"
                >
                  Done · {today.bestAccuracyPct ?? 0}% — see result
                </Link>
              ) : (
                <Link
                  href={`/tests/${today.id}/instructions`}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600 hover:text-white"
                >
                  Play now →
                </Link>
              )}
            </div>
          </>
        ) : (
          <>
            <p className="relative mt-3 font-display text-lg font-bold">A new challenge comes every day.</p>
            <Link href="/fun-zone" className="relative mt-auto pt-5 text-sm font-bold text-orange-300 hover:text-orange-200">
              See past challenges →
            </Link>
          </>
        )}
      </div>

      <Link
        href="/fun-zone"
        className="group relative flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl bg-slate-900 p-5 text-white hover:text-white"
      >
        {wonder?.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote CMS thumbnails of any host
          <img
            src={wonder.thumbnailUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-orange-500">
            <span className="absolute left-1/2 top-[38%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-2xl ring-1 ring-white/40 backdrop-blur transition group-hover:scale-110">
              ▶
            </span>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Wonder of the day</p>
          <p className="mt-1 line-clamp-2 font-display text-lg font-extrabold leading-snug">
            {wonder?.title ?? "Fresh videos every day"}
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-200">
            {wonder ? `▶ ${formatClipLength(wonder.durationSec)} · ${wonder.subject}` : "Open the Fun Zone"}
          </p>
        </div>
      </Link>
    </div>
  );
}

export function SectionTitle({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">{title}</h2>
        {text ? <p className="mt-1 text-sm text-slate-500">{text}</p> : null}
      </div>
      {action}
    </div>
  );
}

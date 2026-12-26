"use client";

import { CaretRightFilled, CheckCircleFilled, LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Skeleton } from "antd";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { LearnerGate } from "@/components/common/LearnerGate";
import { VideoPlayerModal } from "@/components/study-room/chapter/VideoPlayerModal";
import {
  fetchFunVideos,
  fetchFunZone,
  type DailyChallenge,
  type FunVideo,
  type FunVideoKind,
  type FunZone,
  type Streak,
} from "@/lib/api/learn";
import type { ApiUser } from "@/lib/api/types";
import { ApiError } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatClipLength } from "@/lib/format-duration";

/** The Fun Zone sends 20 Quick Bites and 10 wonders; fewer means there are no more. */
const FIRST_BITES = 20;
const FIRST_WONDERS = 10;

export function FunZoneClient() {
  return (
    <LearnerGate returnTo="/fun-zone" title="Fun Zone">
      {({ token, user }) => <FunZonePage token={token} user={user} />}
    </LearnerGate>
  );
}

const SUBJECT_STYLE: Record<string, { emoji: string; bg: string }> = {
  maths: { emoji: "🔢", bg: "from-orange-400 to-rose-500" },
  science: { emoji: "🔬", bg: "from-sky-400 to-indigo-500" },
  evs: { emoji: "🌍", bg: "from-emerald-400 to-teal-600" },
  english: { emoji: "📖", bg: "from-violet-400 to-fuchsia-500" },
  gk: { emoji: "💡", bg: "from-amber-400 to-orange-500" },
};
const subjectStyle = (subject: string) =>
  SUBJECT_STYLE[subject.trim().toLowerCase()] ?? { emoji: "✨", bg: "from-pink-400 to-orange-400" };

function FunZonePage({ token, user }: { token: string; user: ApiUser }) {
  const [data, setData] = useState<FunZone | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState<FunVideo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchFunZone(token).then(
      (d) => {
        if (cancelled) return;
        setData(d);
        setError(null);
      },
      (e: unknown) => !cancelled && setError(e instanceof ApiError ? e.message : "Check your internet connection and try again."),
    );
    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  // Watching counts towards the streak: refresh it once the last report has gone out.
  const closePlayer = useCallback(() => {
    setPlaying(null);
    window.setTimeout(() => setAttempt((n) => n + 1), 1200);
  }, []);

  const name = user.childName?.trim() || "Champ";

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <header>
        <p className="text-sm font-bold uppercase tracking-wider text-primary">Fun Zone</p>
        <h1 className="mt-1 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">
          Hi {name}, ready to explore? <span aria-hidden>🚀</span>
        </h1>
        <p className="mt-1 max-w-xl text-sm text-muted">Short videos, a new wonder every day and a five-question challenge. A few minutes a day keeps your streak going!</p>
      </header>

      {error && !data ? (
        <div role="alert" className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-6 text-center text-sm text-rose-900">
          Could not open the Fun Zone. {error}
          <button type="button" className="font-bold underline" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : null}

      {!data && !error ? (
        <div className="mt-8 space-y-6">
          <Skeleton active paragraph={{ rows: 3 }} className="rounded-3xl border border-border-soft bg-card p-6" />
          <Skeleton active paragraph={{ rows: 5 }} />
        </div>
      ) : null}

      {data ? (
        <>
          <StreakCard streak={data.streak} />
          <Bites token={token} first={data.bites} onPlay={setPlaying} />
          <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Wonders token={token} today={data.wonderOfTheDay} more={data.moreWonders} onPlay={setPlaying} />
            <Challenges today={data.todayChallenge} all={data.challenges} />
          </div>
        </>
      ) : null}

      <VideoPlayerModal
        open={Boolean(playing)}
        title={playing?.title ?? ""}
        videoUrl={playing?.videoUrl ?? ""}
        funVideoId={playing?.id}
        vertical={playing?.kind === "bite"}
        eyebrow={playing?.kind === "bite" ? "Quick Bite" : "Wonder of the Day"}
        onClose={closePlayer}
      />
    </div>
  );
}

/* ───────────── Streak ───────────── */

function StreakCard({ streak }: { streak: Streak }) {
  const progress = Math.min(100, (streak.minutesToday / Math.max(1, streak.minutesNeeded)) * 100);
  const left = Math.max(0, streak.minutesNeeded - streak.minutesToday);
  return (
    <section
      aria-labelledby="streak-title"
      className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b2559] via-[#26307a] to-[#3b2a7a] p-5 text-white shadow-xl shadow-indigo-900/20 sm:p-7"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className={cn(
              "flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-5xl",
              streak.current > 0 ? "bg-orange-500/25" : "bg-white/10 grayscale",
            )}
          >
            🔥
          </span>
          <div>
            <h2 id="streak-title" className="font-display text-sm font-bold uppercase tracking-wider text-white/70">
              Learning streak
            </h2>
            <p className="font-display text-4xl font-extrabold tabular-nums">
              {streak.current} <span className="text-xl font-bold text-white/80">{streak.current === 1 ? "day" : "days"}</span>
            </p>
            <p className="text-sm text-white/70">Best: {streak.best} {streak.best === 1 ? "day" : "days"}</p>
          </div>
        </div>

        <div className="flex-1 md:border-l md:border-white/15 md:pl-6">
          <ol className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="This week">
            {streak.week.map((d) => (
              <li key={d.ymd} className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold sm:h-10 sm:w-10",
                    d.active ? "bg-orange-500 text-white" : "bg-white/10 text-white/50",
                    d.isToday && !d.active && "ring-2 ring-orange-400 ring-offset-2 ring-offset-[#26307a]",
                  )}
                  aria-label={`${d.weekdayShort}: ${d.active ? "learned" : d.isToday ? "today, not done yet" : "no learning"}`}
                >
                  {d.active ? "✓" : d.weekdayShort.charAt(0)}
                </span>
                <span className={cn("text-[0.7rem] font-semibold", d.isToday ? "text-orange-300" : "text-white/60")}>
                  {d.isToday ? "Today" : d.weekdayShort}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3">
            {streak.activeToday ? (
              <p className="font-bold">
                <span aria-hidden>🎉 </span>Today is done! Come back tomorrow to make it {streak.current + 1} days.
              </p>
            ) : (
              <>
                <p className="text-sm font-bold">
                  Learn {left} more {left === 1 ? "minute" : "minutes"} today to {streak.current > 0 ? "keep your streak" : "start a streak"}!
                </p>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"
                  role="progressbar"
                  aria-label="Minutes learned today"
                  aria-valuemin={0}
                  aria-valuemax={streak.minutesNeeded}
                  aria-valuenow={streak.minutesToday}
                >
                  <div className="h-full rounded-full bg-orange-400" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-1 text-xs text-white/60">
                  {streak.minutesToday} of {streak.minutesNeeded} min · classes, tests and videos all count
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Video lists ───────────── */

/** Loads further pages of a kind after the first batch the Fun Zone call returned. */
function useMoreVideos(token: string, kind: FunVideoKind, first: FunVideo[], firstCount: number) {
  const [extra, setExtra] = useState<FunVideo[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(first.length >= firstCount);
  const [busy, setBusy] = useState(false);
  const all = [...first, ...extra.filter((v) => !first.some((f) => f.id === v.id))];

  const loadMore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // Pages are 24 long and start from the newest, so page 1 overlaps the first batch.
      const next = page + 1;
      const r = await fetchFunVideos(token, kind, next);
      setExtra((now) => [...now, ...r.videos.filter((v) => !now.some((x) => x.id === v.id))]);
      setPage(next);
      setHasMore(r.hasMore);
    } catch {
      setHasMore(false);
    } finally {
      setBusy(false);
    }
  };
  return { all, hasMore, busy, loadMore };
}

function Thumb({ video, vertical, small = false }: { video: FunVideo; vertical: boolean; small?: boolean }) {
  const style = subjectStyle(video.subject);
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-gradient-to-br", style.bg, vertical ? "aspect-[9/16]" : "aspect-video")}>
      {video.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-provided image on any host
        <img src={video.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span aria-hidden className={cn("absolute inset-0 flex items-center justify-center pb-6 opacity-95 drop-shadow-lg", small ? "pb-0 text-3xl" : vertical ? "text-6xl" : "text-7xl")}>
          {style.emoji}
        </span>
      )}
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <span
        aria-hidden
        className={cn(
          small && "hidden",
          "absolute bottom-2 left-2 flex items-center justify-center rounded-full bg-white/95 text-primary shadow-lg transition group-hover:scale-110",
          vertical ? "h-10 w-10 text-lg" : "h-11 w-11 text-xl",
        )}
      >
        <CaretRightFilled />
      </span>
      {video.durationSec > 0 ? (
        <span className={cn("absolute rounded-md bg-black/70 px-1.5 py-0.5 font-bold text-white", small ? "bottom-1 right-1 text-[0.6rem]" : "bottom-2 right-2 text-[0.7rem]")}>
          {formatClipLength(video.durationSec)}
        </span>
      ) : null}
    </div>
  );
}

function SectionTitle({ id, emoji, title, text, extra }: { id: string; emoji: string; title: string; text: string; extra?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 id={id} className="font-display text-2xl font-extrabold text-foreground">
          <span aria-hidden className="mr-1.5">
            {emoji}
          </span>
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-muted">{text}</p>
      </div>
      {extra}
    </div>
  );
}

function Bites({ token, first, onPlay }: { token: string; first: FunVideo[]; onPlay: (v: FunVideo) => void }) {
  const { all, hasMore, busy, loadMore } = useMoreVideos(token, "bite", first, FIRST_BITES);
  const rail = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-labelledby="bites-title" className="mt-12">
      <SectionTitle
        id="bites-title"
        emoji="🍿"
        title="Quick Bites"
        text="One idea in about two minutes."
        extra={
          all.length > 3 ? (
            <div className="hidden gap-2 sm:flex">
              <RailButton label="Scroll Quick Bites left" onClick={() => scroll(-1)}>
                <LeftOutlined />
              </RailButton>
              <RailButton label="Scroll Quick Bites right" onClick={() => scroll(1)}>
                <RightOutlined />
              </RailButton>
            </div>
          ) : null
        }
      />
      {all.length === 0 ? (
        <EmptyRow text="New Quick Bites are on the way. Check back soon!" />
      ) : (
        <ul
          ref={rail}
          className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 [scrollbar-width:thin] sm:mx-0 sm:scroll-px-0 sm:px-0 sm:gap-4"
        >
          {all.map((v) => (
            <li key={v.id} className="w-[42%] shrink-0 snap-start sm:w-44 lg:w-48">
              <button
                type="button"
                onClick={() => onPlay(v)}
                className="group block w-full rounded-2xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-label={`Play ${v.title}${v.durationSec ? `, ${formatClipLength(v.durationSec)}` : ""}`}
              >
                <Thumb video={v} vertical />
                <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-foreground">{v.title}</p>
                {v.subject ? <p className="text-xs font-semibold text-muted">{v.subject}</p> : null}
              </button>
            </li>
          ))}
          {hasMore ? (
            <li className="w-[42%] shrink-0 snap-start sm:w-44 lg:w-48">
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={busy}
                className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-surface-subtle text-sm font-bold text-primary transition hover:border-primary disabled:opacity-60"
              >
                <span aria-hidden className="text-3xl">
                  ➕
                </span>
                {busy ? "Loading…" : "More bites"}
              </button>
            </li>
          ) : null}
        </ul>
      )}
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-soft bg-card text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary"
    >
      {children}
    </button>
  );
}

function EmptyRow({ text }: { text: string }) {
  return <p className="mt-5 rounded-2xl border border-dashed border-border-soft bg-surface-subtle/60 px-6 py-10 text-center text-sm text-muted">{text}</p>;
}

function Wonders({
  token,
  today,
  more,
  onPlay,
}: {
  token: string;
  today: FunVideo | null;
  more: FunVideo[];
  onPlay: (v: FunVideo) => void;
}) {
  const firstBatch = today ? [today, ...more] : more;
  const { all, hasMore, busy, loadMore } = useMoreVideos(token, "wonder", firstBatch, FIRST_WONDERS);
  const rest = all.filter((v) => v.id !== today?.id);
  return (
    <section aria-labelledby="wonder-title">
      <SectionTitle id="wonder-title" emoji="🌈" title="Wonder of the Day" text="A big question, answered in a few minutes." />
      {today ? (
        <button
          type="button"
          onClick={() => onPlay(today)}
          className="group mt-5 block w-full overflow-hidden rounded-3xl border border-border-soft bg-card text-left shadow-sm transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label={`Play today's wonder: ${today.title}`}
        >
          <Thumb video={today} vertical={false} />
          <div className="p-4 sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">Today&apos;s wonder{today.subject ? ` · ${today.subject}` : ""}</p>
            <p className="mt-1 font-display text-xl font-extrabold text-foreground">{today.title}</p>
          </div>
        </button>
      ) : (
        <EmptyRow text="Today's wonder is not out yet. Come back a little later!" />
      )}
      {rest.length > 0 ? (
        <>
          <h3 className="mb-3 mt-6 text-sm font-bold uppercase tracking-wider text-muted">More wonders</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {rest.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => onPlay(v)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-border-soft bg-card p-2 text-left transition hover:border-primary/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="w-28 shrink-0">
                    <Thumb video={v} vertical={false} small />
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-bold text-foreground">{v.title}</span>
                    <span className="text-xs text-muted">{new Date(v.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {hasMore ? (
            <button type="button" disabled={busy} onClick={() => void loadMore()} className="mt-4 text-sm font-bold text-primary hover:underline disabled:opacity-60">
              {busy ? "Loading…" : "Show more wonders"}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

/* ───────────── Daily challenge ───────────── */

function dayLabel(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function Challenges({ today, all }: { today: DailyChallenge | null; all: DailyChallenge[] }) {
  const older = all.filter((c) => !c.isToday);
  return (
    <section aria-labelledby="challenge-title">
      <SectionTitle id="challenge-title" emoji="🏆" title="Daily Challenge" text="Five quick questions. New every day!" />
      {today ? (
        <div className="mt-5 rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-orange-50 to-card p-5 dark:from-orange-950/30 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Today{today.subject ? ` · ${today.subject}` : ""}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{today.title}</p>
          <p className="mt-1 text-sm text-muted">
            {today.questionCount} questions · {today.durationMins} min
          </p>
          {today.done ? (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <p className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircleFilled aria-hidden /> Done! You scored {today.bestAccuracyPct ?? 0}%
              </p>
              <div className="flex gap-2 sm:ml-auto">
                {today.bestAttemptId ? (
                  <Link href={`/tests/attempt/${today.bestAttemptId}/result`} className="inline-flex min-h-10 items-center rounded-xl border-2 border-primary px-4 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground">
                    See result
                  </Link>
                ) : null}
                <Link href={`/tests/${today.id}/instructions`} className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-bold text-muted hover:text-primary">
                  Try again
                </Link>
              </div>
            </div>
          ) : (
            <Link
              href={`/tests/${today.id}/instructions`}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-display text-base font-extrabold text-primary-foreground shadow-lg shadow-primary/25 transition hover:opacity-95 sm:w-auto sm:px-8"
            >
              Start today&apos;s challenge <RightOutlined aria-hidden />
            </Link>
          )}
        </div>
      ) : (
        <EmptyRow text="No challenge today. Try one from the last few days below!" />
      )}

      {older.length > 0 ? (
        <>
          <h3 className="mb-3 mt-6 text-sm font-bold uppercase tracking-wider text-muted">Earlier challenges</h3>
          <ul className="divide-y divide-border-soft overflow-hidden rounded-2xl border border-border-soft bg-card">
            {older.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                <span aria-hidden className="text-xl">
                  {c.done ? "✅" : "🎯"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">{c.title}</p>
                  <p className="text-xs text-muted">
                    {dayLabel(c.day)}
                    {c.subject ? ` · ${c.subject}` : ""}
                    {c.done ? ` · scored ${c.bestAccuracyPct ?? 0}%` : ""}
                  </p>
                </div>
                <Link
                  href={c.done && c.bestAttemptId ? `/tests/attempt/${c.bestAttemptId}/result` : `/tests/${c.id}/instructions`}
                  className={cn(
                    "inline-flex min-h-9 shrink-0 items-center rounded-xl px-3 text-sm font-bold",
                    c.done ? "text-muted hover:text-primary" : "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground",
                  )}
                >
                  {c.done ? "Result" : "Play"}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

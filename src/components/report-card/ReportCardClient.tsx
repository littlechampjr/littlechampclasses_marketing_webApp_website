"use client";

import { DownOutlined, LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Select, Skeleton } from "antd";
import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import { LearnerGate } from "@/components/common/LearnerGate";
import { fetchReportCard, REPORT_MAX_WEEKS_BACK, type ReportCard } from "@/lib/api/learn";
import type { ApiUser } from "@/lib/api/types";
import { ApiError } from "@/lib/api/types";
import { cn } from "@/lib/cn";

export function ReportCardClient() {
  return (
    <LearnerGate returnTo="/report-card" title="Weekly report card">
      {({ token, user }) => <Report token={token} user={user} />}
    </LearnerGate>
  );
}

type Query = { batchId: string | null; weekOffset: number };

function Report({ token, user }: { token: string; user: ApiUser }) {
  const [query, setQuery] = useState<Query>({ batchId: null, weekOffset: 0 });
  const [loaded, setLoaded] = useState<{ query: Query; card: ReportCard } | null>(null);
  const [failure, setFailure] = useState<{ query: Query; status: number; text: string } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchReportCard(token, query).then(
      (card) => {
        if (cancelled) return;
        setLoaded({ query, card });
        setFailure(null);
      },
      (e: unknown) =>
        !cancelled &&
        setFailure({
          query,
          status: e instanceof ApiError ? e.status : 0,
          text: e instanceof ApiError ? e.message : "Check your internet connection and try again.",
        }),
    );
    return () => {
      cancelled = true;
    };
  }, [token, query, attempt]);

  const card = loaded?.card ?? null;
  const fresh = loaded?.query === query;
  const childName = user.childName?.trim() || "Your child";

  if (failure?.query === query && failure.status === 404 && !card) {
    return (
      <Shell>
        <div className="mx-auto mt-6 max-w-lg rounded-[1.75rem] border border-border-soft bg-card px-6 py-12 text-center">
          <p className="text-5xl" aria-hidden>
            📒
          </p>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">No report card yet</h1>
          <p className="mt-2 text-muted">{failure.text}. Weekly report cards start with the first week of classes.</p>
          <Link href="/programs/after-school" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-6 font-bold text-primary-foreground">
            Explore programs
          </Link>
        </div>
      </Shell>
    );
  }

  const weekOffset = card?.weekOffset ?? query.weekOffset;
  const go = (delta: number) =>
    setQuery((q) => ({ batchId: card?.batch.batchId ?? q.batchId, weekOffset: Math.min(0, Math.max(-REPORT_MAX_WEEKS_BACK, q.weekOffset + delta)) }));

  return (
    <Shell>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-accent">Weekly report card</p>
          <h1 className="mt-1 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">
            {childName}&apos;s week
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            How the week went in live classes, quizzes and self-study. Numbers update as the week goes on.
          </p>
        </div>
        {card && card.batches.length > 1 ? (
          <label className="flex flex-col gap-1 text-xs font-semibold text-muted lg:w-80">
            Program
            <Select
              size="large"
              value={card.batch.batchId}
              options={card.batches.map((b) => ({ value: b.batchId, label: b.label }))}
              onChange={(batchId: string) => setQuery((q) => ({ batchId, weekOffset: q.weekOffset }))}
              aria-label="Choose a program"
              popupMatchSelectWidth={false}
            />
          </label>
        ) : null}
      </header>

      <div className="mt-6 flex items-center gap-2 rounded-2xl border border-border-soft bg-card p-2 shadow-sm">
        <WeekButton label="Previous week" disabled={!card || !card.canGoBack || !fresh} onClick={() => go(-1)}>
          <LeftOutlined />
        </WeekButton>
        <div className="min-w-0 flex-1 text-center" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {weekOffset === 0 ? "This week" : weekOffset === -1 ? "Last week" : `${-weekOffset} weeks ago`}
          </p>
          <p className="font-display text-lg font-extrabold text-foreground">{card?.weekLabel ?? "…"}</p>
        </div>
        <WeekButton label="Next week" disabled={weekOffset >= 0 || !fresh} onClick={() => go(1)}>
          <RightOutlined />
        </WeekButton>
      </div>
      {weekOffset < -1 ? (
        <div className="mt-2 text-center">
          <button
            type="button"
            className="text-sm font-bold text-primary hover:underline"
            onClick={() => setQuery((q) => ({ batchId: card?.batch.batchId ?? q.batchId, weekOffset: 0 }))}
          >
            Back to this week
          </button>
        </div>
      ) : null}

      {failure?.query === query && failure.status !== 404 ? (
        <div role="alert" className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-5 text-center text-sm text-rose-900 sm:flex-row sm:justify-between sm:text-left">
          <span>Could not load the report card. {failure.text}</span>
          <button type="button" className="font-bold text-rose-900 underline" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : null}

      {!card ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} active paragraph={{ rows: 5 }} className="rounded-3xl border border-border-soft bg-card p-6" />
          ))}
        </div>
      ) : (
        <div className={cn("transition-opacity", fresh ? "opacity-100" : "opacity-50")} aria-busy={!fresh}>
          <Highlights card={card} childName={childName} />
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <QuizCard card={card} />
            <TimeCard card={card} />
            <AttendanceCard card={card} />
            <ParticipationCard card={card} childName={childName} />
          </div>
          <p className="mt-6 text-center text-xs text-muted">
            Learning time adds up live classes, tests, class recordings and Fun Zone videos.
            {card.testsTaken > 0 ? ` ${card.testsTaken} practice test${card.testsTaken > 1 ? "s" : ""} finished this week.` : ""}
          </p>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12">{children}</div>;
}

function WeekButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:text-zinc-300 disabled:hover:bg-transparent dark:disabled:text-zinc-600"
    >
      {children}
    </button>
  );
}

/* ───────────── Headline ───────────── */

function headline(card: ReportCard, name: string): { emoji: string; text: string } {
  const { attendance: a, quizzes: q, learningTime: t } = card;
  if (a.held === 0 && t.totalMinutes === 0) return { emoji: "🌱", text: `A fresh week for ${name}. Join a class or watch a Quick Bite to get started!` };
  if (a.held > 0 && a.attended === a.held && q.answered > 0 && q.accuracyPct >= 70) {
    return { emoji: "🌟", text: `Superstar week! ${name} came to every class and got most quiz answers right.` };
  }
  if (a.held > 0 && a.attended === a.held) return { emoji: "🎯", text: `Full attendance! ${name} did not miss a single class.` };
  if (t.goalDays >= 3) return { emoji: "🔥", text: `${name} hit the daily learning goal on ${t.goalDays} days. Keep it going!` };
  if (a.held > 0 && a.attended < a.held) {
    return { emoji: "💪", text: `${name} missed ${a.held - a.attended} class${a.held - a.attended > 1 ? "es" : ""}. The recordings are ready to catch up.` };
  }
  return { emoji: "👏", text: `Good effort this week, ${name}! A little learning every day adds up.` };
}

function Highlights({ card, childName }: { card: ReportCard; childName: string }) {
  const h = headline(card, childName);
  const tiles: { label: string; value: string; sub: string }[] = [
    {
      label: "Classes attended",
      value: card.attendance.held ? `${card.attendance.attended}/${card.attendance.held}` : "—",
      sub: card.attendance.held ? `${card.attendance.presentPct}% present` : "No classes yet",
    },
    {
      label: "Quiz accuracy",
      value: card.quizzes.answered ? `${card.quizzes.accuracyPct}%` : "—",
      sub: card.quizzes.answered
        ? `${card.quizzes.correct} of ${card.quizzes.answered} right`
        : card.quizzes.asked
          ? "None answered yet"
          : "No quizzes yet",
    },
    {
      label: "Learning a day",
      value: `${card.learningTime.avgMinutesPerDay} min`,
      sub: `${card.learningTime.totalMinutes} min this week`,
    },
    {
      label: "Goal days",
      value: `${card.learningTime.goalDays}`,
      sub: `${card.learningTime.goalMinutes}+ min days`,
    },
  ];
  return (
    <section aria-label="This week in short" className="mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-orange-400 to-amber-400 p-5 text-white shadow-lg shadow-orange-500/20 sm:p-6">
      <p className="flex items-start gap-3 font-display text-lg font-extrabold leading-snug sm:text-xl">
        <span aria-hidden className="text-3xl leading-none">
          {h.emoji}
        </span>
        {h.text}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-white/95 px-4 py-3 text-foreground dark:bg-card">
            <dt className="text-xs font-semibold text-muted">{t.label}</dt>
            <dd className="mt-0.5 font-display text-2xl font-extrabold tabular-nums">{t.value}</dd>
            <dd className="text-xs text-muted">{t.sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ───────────── Shared bits ───────────── */

function ReportSection({ icon, title, subtitle, children }: { icon: string; title: string; subtitle: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col rounded-3xl border border-border-soft bg-card p-5 shadow-sm sm:p-6 dark:shadow-none">
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-subtle text-2xl">
          {icon}
        </span>
        <div>
          <h2 id={id} className="font-display text-lg font-extrabold text-foreground">
            {title}
          </h2>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

function Empty({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-surface-subtle/70 px-4 py-8 text-center">
      <p className="text-3xl" aria-hidden>
        {emoji}
      </p>
      <p className="mt-2 font-display font-bold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>
    </div>
  );
}

/** "You" against "Class average" on one 0–100 scale: two bars, one shared axis. */
function Compare({ you, cls, youLabel = "Your child", unit = "%" }: { you: number; cls: number; youLabel?: string; unit?: string }) {
  const rows = [
    { label: youLabel, value: you, bar: "bg-primary" },
    { label: "Class average", value: cls, bar: "bg-zinc-400 dark:bg-zinc-500" },
  ];
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-sm">
          <span className="font-semibold text-foreground/85">{r.label}</span>
          <span className="h-3 overflow-hidden rounded-r bg-zinc-100 dark:bg-white/10" aria-hidden>
            <span className={cn("block h-full rounded-r", r.bar)} style={{ width: `${Math.min(100, Math.max(0, r.value))}%` }} />
          </span>
          <span className="text-right font-bold tabular-nums text-foreground">
            {r.value}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

function Verdict({ you, cls, good, ok }: { you: number; cls: number; good: string; ok: string }) {
  const ahead = you >= cls;
  return (
    <p
      className={cn(
        "mt-3 rounded-xl px-3 py-2 text-sm font-semibold",
        ahead ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
      )}
    >
      <span aria-hidden className="mr-1.5">
        {ahead ? "✅" : "💡"}
      </span>
      {ahead ? good : ok}
    </p>
  );
}

function SubjectList({ summary, rows }: { summary: string; rows: { subject: string; main: string; pct: number; note: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (rows.length === 0) return null;
  return (
    <div className="mt-4 border-t border-border-soft pt-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg py-1 text-sm font-bold text-primary"
      >
        {summary}
        <DownOutlined className={cn("text-xs transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open ? (
        <ul id={id} className="mt-2 space-y-2.5">
          {rows.map((r) => (
            <li key={r.subject} className="text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-foreground">{r.subject}</span>
                <span className="text-xs text-muted">{r.note}</span>
              </div>
              <div className="mt-1 flex items-center gap-3">
                <span className="h-2 flex-1 overflow-hidden rounded-r bg-zinc-100 dark:bg-white/10" aria-hidden>
                  <span className="block h-full rounded-r bg-primary" style={{ width: `${r.pct}%` }} />
                </span>
                <span className="w-10 text-right font-bold tabular-nums text-foreground">{r.main}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ───────────── The four cards ───────────── */

function QuizCard({ card }: { card: ReportCard }) {
  const q = card.quizzes;
  return (
    <ReportSection icon="⚡" title="Class quizzes" subtitle="Quick questions the teacher asks during live class">
      {q.asked === 0 ? (
        <Empty emoji="❓" title="No class quizzes this week yet" text="When the teacher asks quick questions in class, the answers show up here." />
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <Figure label="Asked" value={q.asked} />
            <Figure label="Answered" value={q.answered} />
            <Figure label="Correct" value={q.correct} />
          </dl>
          <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-muted">Accuracy</h3>
          {q.answered === 0 ? (
            <p className="text-sm text-muted">No answers yet this week. Answering quick questions in class helps the teacher see what needs practice.</p>
          ) : (
            <>
              <Compare you={q.accuracyPct} cls={q.classAccuracyPct} />
              <Verdict
                you={q.accuracyPct}
                cls={q.classAccuracyPct}
                good="At or above the class average. Well done!"
                ok="A little below the class average. Watching the class recordings helps."
              />
            </>
          )}
          <SubjectList
            summary="See by subject"
            rows={q.bySubject.map((s) => ({
              subject: s.subject,
              main: s.answered ? `${s.accuracyPct}%` : "—",
              pct: s.accuracyPct,
              note: `${s.correct} right · ${s.answered} of ${s.asked} answered`,
            }))}
          />
        </>
      )}
    </ReportSection>
  );
}

function Figure({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl bg-surface-subtle/70 px-2 py-3">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="font-display text-2xl font-extrabold tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

function TimeCard({ card }: { card: ReportCard }) {
  const t = card.learningTime;
  const [hover, setHover] = useState<string | null>(null);
  const today = t.byDay.findIndex((d) => d.ymd === todayYmd(t.byDay));
  const max = Math.max(t.goalMinutes * 1.5, ...t.byDay.map((d) => d.minutes), 1);
  const top = Math.ceil(max / 10) * 10;
  const goalPos = (t.goalMinutes / top) * 100;
  return (
    <ReportSection icon="⏱️" title="Learning time" subtitle={`Classes, tests and videos. Daily goal: ${t.goalMinutes} minutes`}>
      <dl className="grid grid-cols-2 gap-2 text-center">
        <Figure label="Average a day" value={`${t.avgMinutesPerDay} min`} />
        <Figure label="Goal reached" value={`${t.goalDays} ${t.goalDays === 1 ? "day" : "days"}`} />
      </dl>
      <figure className="mt-5">
        <figcaption className="sr-only">Minutes of learning each day this week</figcaption>
        <div className="relative h-40 pl-8">
          {/* Axis ticks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 flex w-7 flex-col justify-between text-right text-[0.65rem] tabular-nums text-muted" aria-hidden>
            <span>{top}</span>
            <span>{top / 2}</span>
            <span>0</span>
          </div>
          <div className="relative h-full border-b border-zinc-200 dark:border-white/15">
            <div className="absolute inset-x-0 top-0 border-t border-zinc-100 dark:border-white/5" aria-hidden />
            <div className="absolute inset-x-0 top-1/2 border-t border-zinc-100 dark:border-white/5" aria-hidden />
            {/* Goal line */}
            <div className="absolute inset-x-0 z-10 border-t-[1.5px] border-dashed border-zinc-500" style={{ bottom: `${goalPos}%` }} aria-hidden>
              <span className="absolute -top-5 right-0 rounded bg-card px-1 text-[0.65rem] font-bold text-muted">Goal {t.goalMinutes} min</span>
            </div>
            <ol className="absolute inset-0 grid grid-cols-7 items-end">
              {t.byDay.map((d, i) => {
                const future = today >= 0 && i > today;
                const met = d.minutes >= t.goalMinutes;
                const height = d.minutes > 0 ? Math.max(3, (d.minutes / top) * 100) : 0;
                return (
                  <li key={d.ymd} className="relative flex h-full items-end justify-center">
                    <button
                      type="button"
                      className="group flex h-full w-full items-end justify-center focus-visible:outline-none"
                      onMouseEnter={() => setHover(d.ymd)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(d.ymd)}
                      onBlur={() => setHover(null)}
                      aria-label={`${d.weekdayShort} ${d.dateLabel}: ${d.minutes} minutes${met ? ", goal reached" : ""}`}
                    >
                      <span
                        className={cn(
                          "block w-[min(24px,60%)] rounded-t-[4px] transition group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2",
                          future || height === 0 ? "bg-zinc-200 dark:bg-white/10" : "bg-primary",
                        )}
                        style={{ height: height > 0 ? `${height}%` : "2px" }}
                      />
                    </button>
                    {hover === d.ymd ? (
                      <span
                        className="pointer-events-none absolute z-20 whitespace-nowrap rounded-lg bg-zinc-900 px-2 py-1 text-xs font-semibold text-white shadow-lg"
                        style={{ bottom: `calc(${height}% + 6px)` }}
                      >
                        {d.dateLabel}: {d.minutes} min{met ? " ✓" : ""}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <ol className="mt-1.5 grid grid-cols-7 pl-8 text-center text-xs" aria-hidden>
          {t.byDay.map((d, i) => (
            <li key={d.ymd} className={cn("font-semibold", i === today ? "text-primary" : "text-muted")}>
              {d.weekdayShort}
              {d.minutes >= t.goalMinutes ? <span className="block text-[0.7rem] text-emerald-600">✓</span> : <span className="block text-[0.7rem]">&nbsp;</span>}
            </li>
          ))}
        </ol>
        <table className="sr-only">
          <caption>Learning minutes by day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {t.byDay.map((d) => (
              <tr key={d.ymd}>
                <th scope="row">
                  {d.weekdayShort} {d.dateLabel}
                </th>
                <td>{d.minutes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
      {t.totalMinutes === 0 ? (
        <p className="mt-3 text-center text-sm text-muted">No learning time yet this week. Even 5 minutes a day keeps the streak alive!</p>
      ) : null}
    </ReportSection>
  );
}

/** Today's date in the week, by the server's day list (it uses the school's time zone). */
function todayYmd(days: { ymd: string }[]): string {
  const local = new Date();
  const ymd = `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`;
  return days.some((d) => d.ymd === ymd) ? ymd : "";
}

function AttendanceCard({ card }: { card: ReportCard }) {
  const a = card.attendance;
  return (
    <ReportSection icon="🏫" title="Attendance" subtitle="Live classes joined this week">
      {a.held === 0 ? (
        <Empty emoji="📅" title="No classes this week yet" text="Live classes held this week will be counted here." />
      ) : (
        <>
          <p className="font-display text-4xl font-extrabold tabular-nums text-foreground">
            {a.attended}
            <span className="text-xl text-muted"> / {a.held}</span>
          </p>
          <p className="text-sm text-muted">classes attended</p>
          <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-muted">Present</h3>
          <Compare you={a.presentPct} cls={a.classPresentPct} />
          <Verdict
            you={a.presentPct}
            cls={a.classPresentPct}
            good="Coming to class as often as most of the class, or more."
            ok="Missed a few. Every class has a recording to catch up."
          />
          <SubjectList
            summary="See by subject"
            rows={a.bySubject.map((s) => ({
              subject: s.subject,
              main: `${s.presentPct}%`,
              pct: s.presentPct,
              note: `${s.attended} of ${s.held} classes`,
            }))}
          />
        </>
      )}
    </ReportSection>
  );
}

function ParticipationCard({ card, childName }: { card: ReportCard; childName: string }) {
  const e = card.engagement;
  const items = [
    { emoji: "💬", label: "Chat messages", value: e.chatMessages, tip: "Questions and answers in class chat" },
    { emoji: "✋", label: "Hands raised", value: e.handsRaised, tip: "Classes where they raised a hand" },
    { emoji: "🎤", label: "Spoke in class", value: e.cameOnStage, tip: "Times the teacher let them speak" },
  ];
  const total = e.chatMessages + e.handsRaised + e.cameOnStage;
  return (
    <ReportSection icon="🙋" title="Taking part" subtitle="How much they joined in during live classes">
      {card.attendance.held === 0 ? (
        <Empty emoji="🎈" title="No classes this week yet" text="Chat, raised hands and speaking turns from live classes show up here." />
      ) : (
        <>
          <ul className="space-y-2.5">
            {items.map((it) => (
              <li key={it.label} className="flex items-center gap-3 rounded-2xl bg-surface-subtle/70 px-4 py-3">
                <span aria-hidden className="text-2xl">
                  {it.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-foreground">{it.label}</span>
                  <span className="block text-xs text-muted">{it.tip}</span>
                </span>
                <span className="font-display text-2xl font-extrabold tabular-nums text-foreground">{it.value}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {total === 0
              ? `Encourage ${childName} to say hello in chat or raise a hand. Teachers love questions!`
              : e.cameOnStage > 0
                ? `${childName} spoke up in class this week. That builds real confidence!`
                : `Nice! Next step: raise a hand and answer out loud.`}
          </p>
        </>
      )}
    </ReportSection>
  );
}

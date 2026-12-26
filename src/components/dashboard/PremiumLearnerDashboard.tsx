"use client";

import {
  CalendarOutlined,
  ClockCircleOutlined,
  LeftOutlined,
  PaperClipOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Drawer, Select, Skeleton, Space } from "antd";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useBatchWeekSchedule } from "@/hooks/useBatchWeekSchedule";
import { useLiveStatuses } from "@/hooks/useLiveStatuses";
import { useNow } from "@/hooks/useNow";
import type { LiveClassStatus } from "@/lib/api/live";
import type { ApiLearnerClassSession, ApiLearnerDashboard } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { ClassActions, LiveBadge, sessionPhase } from "./ClassActions";
import { RecentClasses } from "./RecentClasses";

const FALLBACK_THUMB = "/courses/thumb-stories.svg";

function teacherThumbForSubject(subject: string): string {
  const s = subject.toLowerCase();
  if (s.includes("math")) return "/courses/thumb-maths.svg";
  if (s.includes("sci")) return "/courses/thumb-science.svg";
  if (s.includes("eng")) return "/courses/thumb-english.webp";
  return FALLBACK_THUMB;
}

type Props = {
  token: string;
  data: ApiLearnerDashboard;
  loading: boolean;
  requestBatchId: string | undefined;
  onBatchChange: (batchId: string) => void;
  onRefetch: () => void;
};

export function PremiumLearnerDashboard({
  token,
  data,
  loading,
  requestBatchId,
  onBatchChange,
  onRefetch,
}: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  const openScheduleDrawer = useCallback(() => {
    setWeekOffset(0);
    setDrawerOpen(true);
  }, []);

  const closeScheduleDrawer = useCallback(() => {
    setWeekOffset(0);
    setDrawerOpen(false);
  }, []);

  const batchId = data.selectedBatchId;

  const { data: weekData, loading: weekLoading } = useBatchWeekSchedule(
    token,
    batchId,
    weekOffset,
    drawerOpen && Boolean(batchId),
  );

  const visibleIds = useMemo(
    () => [
      ...data.todaySessions.map((x) => x.id),
      ...data.upcomingSessions.map((x) => x.id),
      ...(weekData?.days.flatMap((d) => d.sessions.map((x) => x.id)) ?? []),
    ],
    [data.todaySessions, data.upcomingSessions, weekData],
  );
  const statuses = useLiveStatuses(token, visibleIds);

  const selectOptions = useMemo(
    () =>
      data.enrollments.map((e) => ({
        value: e.batchId,
        label: `${e.courseTitle} · Batch ${e.batchCode} (${e.dateRangeLabel})`,
      })),
    [data.enrollments],
  );

  const selectValue = requestBatchId ?? data.selectedBatchId ?? undefined;

  const onSelect = useCallback(
    (value: string) => {
      onBatchChange(value);
    },
    [onBatchChange],
  );

  const bumpWeek = useCallback((delta: number) => {
    setWeekOffset((w) => w + delta);
  }, []);

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-10 sm:px-6 lg:px-8 sm:pt-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
            Your learning hub
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pick a program batch to see today&apos;s live plan and your week at a glance.
          </p>
        </div>
        <Button
          type="default"
          icon={<CalendarOutlined />}
          className="h-11 rounded-xl border-2 border-primary bg-card font-semibold text-primary shadow-sm transition duration-200 hover:bg-primary hover:text-primary-foreground hover:shadow-md hover:shadow-primary/20 px-4 py-2"
          onClick={openScheduleDrawer}
        >
          Weekly schedule
        </Button>
      </div>

      <div className="mt-8 max-w-xl">
        <Select
          size="large"
          className="w-full border-2 border-border-soft bg-card rounded-xl px-4 py-2 shadow-sm transition duration-200 hover:border-primary/40 focus:border-primary focus:shadow-md focus:shadow-primary/20"
          classNames={{
            popup: { root: "px-4 py-2 text-sm" },
          }}
          options={selectOptions}
          value={selectValue}
          onChange={onSelect}
          loading={loading}
          placeholder="Select a course"
          popupMatchSelectWidth={false}
        />
      </div>

      <section className="mt-8" aria-labelledby="your-classes-heading">
        <NextSevenDays
          loading={loading}
          sessions={[...data.todaySessions, ...data.upcomingSessions]}
          todayYmd={data.weekHints.todayYmd}
          statuses={statuses}
          onOpenTimetable={openScheduleDrawer}
        />

        {batchId ? <RecentClasses token={token} batchId={batchId} /> : null}


        <div className="mt-8 flex flex-col items-center gap-6 sm:mt-10">
          <Link
            href="/my-programs"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-primary px-6 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
          >
            View all programs
          </Link>
          {/* <div className="relative h-40 w-full max-w-md opacity-90 dark:opacity-80">
            <Image
              src="/courses/thumb-stories.svg"
              alt=""
              fill
              className="object-contain object-bottom"
              unoptimized
            />
          </div> */}
        </div>
      </section>

      <Drawer
        title={
          <span className="font-display text-lg font-bold text-foreground">Weekly schedule</span>
        }
        placement="right"
        size={420}
        onClose={closeScheduleDrawer}
        open={drawerOpen}
        destroyOnClose
        styles={{
          body: {
            paddingTop: 16,
            paddingBottom: 24,
            paddingLeft: 20,
            paddingRight: 20,
            background: "var(--background)",
          },
          header: {
            borderBottomColor: "var(--border-soft)",
            paddingTop: 18,
            paddingBottom: 18,
            paddingLeft: 20,
            paddingRight: 20,
          },
        }}
        // className="[&_.ant-drawer-close]:!text-foreground [&_.ant-drawer-close]:!top-4 [&_.ant-drawer-close]:!right-4"
      >
        <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-border-soft bg-card px-3 py-2 shadow-sm dark:shadow-none">
          <Button
            type="text"
            size="large"
            onClick={() => bumpWeek(-1)}
            aria-label="Previous week"
            className="!text-base !font-bold px-4 py-2 rounded-xl !text-primary hover:!bg-primary/10"
          >
            <LeftOutlined/>
          </Button>
          <div className="flex-1 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Selected week</p>
            <div className="text-sm font-bold text-foreground">
              {weekLoading && !weekData ? (
                <Skeleton.Button active size="small" className="!w-40" />
              ) : (
                weekData?.weekRangeLabel ?? "—"
              )}
            </div>
          </div>
          <Button
            type="text"
            size="large"
            onClick={() => bumpWeek(1)}
            aria-label="Next week"
            className="!text-base !font-bold px-4 py-2 rounded-xl !text-primary hover:!bg-primary/10"
          >
            <RightOutlined/>
          </Button>
        </div>

        {weekLoading && !weekData ? (
          <Skeleton active paragraph={{ rows: 8 }} />
        ) : weekData ? (
          <div className="space-y-8">
            {weekData.days.map((day) => (
              <div key={day.ymd}>
                <div className="flex flex-wrap items-center gap-2 border-b border-primary/25 pb-2">
                  <span className="text-sm font-bold text-primary">
                    {day.dateLabel} · {day.weekdayShort}
                  </span>
                  {day.relativeLabel ? (
                    <span className="rounded-full border border-primary/40 px-2 py-0.5 text-xs font-semibold text-primary">
                      {day.relativeLabel}
                    </span>
                  ) : null}
                </div>
                {day.sessions.length === 0 ? (
                  <p className="mt-3 text-sm font-semibold text-muted">No classes scheduled</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {day.sessions.map((s) => (
                      <li
                        key={s.id}
                        className="rounded-xl border border-border-soft bg-card p-0 shadow-sm transition hover:border-primary/30 dark:shadow-none"
                      >
                        <ScheduleSessionRow session={s} status={statuses[s.id]} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Unable to load this week.</p>
        )}

        <div className="mt-8">
          <Button type="link" onClick={() => void onRefetch()} className="!p-0">
            Refresh today&apos;s classes
          </Button>
        </div>
      </Drawer>
    </div>
  );
}

function ScheduleSessionRow({ session: s, status }: { session: ApiLearnerClassSession; status: LiveClassStatus | undefined }) {
  const now = useNow(30_000);
  const live = sessionPhase(s, status, now) === "live";
  return (
    <div className="p-3">
      <div className="flex gap-3">
        <div className="relative h-15 w-16 shrink-0 overflow-hidden rounded-lg bg-foreground/5">
          <Image
            src={
              s.teacherImageUrl?.trim() ? s.teacherImageUrl.trim() : teacherThumbForSubject(s.subject)
            }
            alt=""
            fill
            className="object-cover"
            sizes="64px"
            unoptimized={
              !s.teacherImageUrl?.trim() ||
              s.teacherImageUrl.endsWith(".svg") ||
              s.teacherImageUrl.endsWith(".webp")
            }
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-xs font-semibold text-accent">
            {s.subject}
            {live ? <LiveBadge /> : null}
          </p>
          <p className="truncate font-bold text-foreground">{s.title}</p>
          <Space size={10} className="mt-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <ClockCircleOutlined />
              {s.startsAtLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockCircleOutlined />
              {s.durationLabel}
            </span>
          </Space>
        </div>
        {s.hasAttachments ? (
          <PaperClipOutlined className="mt-auto shrink-0 text-primary" aria-label="Has class notes" />
        ) : null}
      </div>
      <div className="mt-3">
        <ClassActions session={s} status={status} compact />
      </div>
    </div>
  );
}

function LearnerClassCard({
  session,
  mode,
  status,
}: {
  session: ApiLearnerClassSession;
  mode: "today" | "upcoming";
  status: LiveClassStatus | undefined;
}) {
  const now = useNow(30_000);
  const thumb =
    session.teacherImageUrl?.trim() || teacherThumbForSubject(session.subject);
  const svg = thumb.endsWith(".svg");
  const live = sessionPhase(session, status, now) === "live";

  const whenBadge = live ? (
    <LiveBadge />
  ) : mode === "today" ? (
    <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-200">
      Today
    </span>
  ) : session.isTomorrow ? (
    <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-950 dark:text-amber-100">
      Tomorrow
    </span>
  ) : (
    <span className="inline-flex max-w-full truncate rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-semibold text-sky-950 dark:text-sky-100">
      {session.dayLabel}
    </span>
  );

  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:border-primary/30 hover:shadow-md dark:shadow-none",
        live ? "border-red-300 ring-2 ring-red-500/20 dark:border-red-900" : "border-border-soft",
      )}
    >
      <div className="flex gap-4 p-4 sm:p-5">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface-subtle/70 ring-1 ring-border-soft sm:h-28 sm:w-28 dark:bg-card">
          <div className="absolute inset-0 bg-[radial-gradient(120px_80px_at_30%_10%,rgba(249,115,22,0.18),transparent_60%),radial-gradient(120px_80px_at_80%_90%,rgba(14,165,233,0.12),transparent_55%)]" />
          <Image
            src={thumb}
            alt=""
            fill
            className="relative object-cover"
            sizes="112px"
            unoptimized={svg}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {whenBadge}
            <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", subjectTone(session.subject))}>
              {session.subject}
            </span>
          </div>

          <h3 className="mt-1 font-display text-lg font-extrabold leading-snug text-foreground">
            {session.title}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ClockCircleOutlined className="text-primary/80" />
              {session.startsAtLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockCircleOutlined className="text-primary/80" />
              {session.durationLabel}
            </span>
          </div>
          {session.teacherName ? <p className="mt-1 text-xs text-muted">with {session.teacherName}</p> : null}

          {session.statusMicrocopy ? (
            <div className="mt-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-950 dark:text-emerald-100">
              {session.statusMicrocopy}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-auto border-t border-border-soft px-4 py-3 sm:px-5">
        <ClassActions session={session} status={status} />
      </div>
    </article>
  );
}

const SUBJECT_TONE: Record<string, string> = {
  maths: "bg-orange-50 text-orange-700 ring-orange-200",
  mathematics: "bg-orange-50 text-orange-700 ring-orange-200",
  science: "bg-sky-50 text-sky-700 ring-sky-200",
  english: "bg-violet-50 text-violet-700 ring-violet-200",
  "social studies": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sst: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};
const subjectTone = (s: string) => SUBJECT_TONE[s.trim().toLowerCase()] ?? "bg-slate-50 text-slate-700 ring-slate-200";

/** The next seven days of the selected batch, grouped by day, filterable by subject. */
function NextSevenDays({
  loading,
  sessions,
  statuses,
  todayYmd,
  onOpenTimetable,
}: {
  loading: boolean;
  sessions: ApiLearnerClassSession[];
  todayYmd: string;
  statuses: Record<string, LiveClassStatus>;
  onOpenTimetable: () => void;
}) {
  const [subject, setSubject] = useState<string | null>(null);
  const subjects = useMemo(() => [...new Set(sessions.map((s) => s.subject).filter(Boolean))].sort(), [sessions]);
  const active = subject && subjects.includes(subject) ? subject : null;
  const days = useMemo(() => {
    const shown = active ? sessions.filter((s) => s.subject === active) : sessions;
    const map = new Map<string, { label: string; isToday: boolean; isTomorrow: boolean; items: ApiLearnerClassSession[] }>();
    for (const s of shown) {
      const d = map.get(s.scheduleDateYmd) ?? {
        label: s.dayLabel,
        isToday: s.scheduleDateYmd === todayYmd,
        isTomorrow: s.isTomorrow,
        items: [],
      };
      d.items.push(s);
      map.set(s.scheduleDateYmd, d);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ymd, d]) => ({ ymd, ...d }));
  }, [sessions, active, todayYmd]);

  return (
    <section className="mt-8" aria-labelledby="next-days-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="next-days-heading" className="font-display text-xl font-bold text-foreground">
            Next 7 days
          </h2>
          <p className="mt-1 text-sm text-muted">
            {sessions.length > 0
              ? `${sessions.length} live ${sessions.length === 1 ? "class" : "classes"} coming up. Join from here at class time.`
              : "Your upcoming live classes appear here."}
          </p>
        </div>
        <button type="button" onClick={onOpenTimetable} className="text-sm font-bold text-primary hover:underline">
          Full timetable →
        </button>
      </div>

      {subjects.length > 1 ? (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
          {[null, ...subjects].map((s) => (
            <button
              key={s ?? "all"}
              type="button"
              onClick={() => setSubject(s)}
              aria-pressed={active === s}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-bold ring-1 transition",
                active === s ? "bg-slate-950 text-white ring-slate-950" : "bg-white text-slate-700 ring-slate-200 hover:ring-slate-300",
              )}
            >
              {s ?? "All subjects"}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-6 space-y-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton active paragraph={{ rows: 3 }} className="rounded-2xl border border-border-soft bg-card p-4" />
            <Skeleton active paragraph={{ rows: 3 }} className="rounded-2xl border border-border-soft bg-card p-4" />
          </div>
        ) : days.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-soft bg-surface-subtle/60 px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-foreground">No classes in the next 7 days</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">Open the full timetable to see other weeks.</p>
          </div>
        ) : (
          days.map((d) => (
            <div key={d.ymd}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900">{d.label}</span>
                {d.isToday ? (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800">Today</span>
                ) : d.isTomorrow ? (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-900">Tomorrow</span>
                ) : null}
                <span className="h-px flex-1 bg-slate-200" aria-hidden />
                <span className="text-xs font-semibold text-slate-500">
                  {d.items.length} {d.items.length === 1 ? "class" : "classes"}
                </span>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {d.items.map((s) => (
                  <LearnerClassCard key={s.id} session={s} mode={d.isToday ? "today" : "upcoming"} status={statuses[s.id]} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}


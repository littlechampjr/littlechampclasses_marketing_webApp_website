"use client";

import { App, Skeleton } from "antd";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LearnerGate } from "@/components/common/LearnerGate";
import { fetchLearnerDashboard } from "@/lib/api/learnerDashboard";
import { supportApi, type Doubt, type Notice, type ParentMeeting } from "@/lib/api/support";
import { ApiError } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

const SUBJECTS = ["Maths", "Science", "English", "Social Studies", "Other"] as const;
const TZ = "Asia/Kolkata";
const whenFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: TZ });
const dayFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: TZ });

type Program = { batchId: string; label: string };

export function SupportClient() {
  return (
    <LearnerGate returnTo="/doubts" title="Doubts & PTM">
      {({ token }) => <Support token={token} />}
    </LearnerGate>
  );
}

function Card({ title, hint, children, className }: { title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 rounded-3xl border border-border-soft bg-card p-5 shadow-sm sm:p-6", className)}>
      <h2 className="font-display text-lg font-extrabold text-foreground">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Support({ token }: { token: string }) {
  const { message } = App.useApp();
  const { openPicker } = useBookDemoFlow();
  const [programs, setPrograms] = useState<Program[] | null>(null);
  const [doubts, setDoubts] = useState<Doubt[] | null>(null);
  const [meetings, setMeetings] = useState<ParentMeeting[] | null>(null);
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const loadMeetings = useCallback(
    () => supportApi(token).meetings().then((r) => setMeetings(r.meetings)),
    [token],
  );

  useEffect(() => {
    let cancelled = false;
    const api = supportApi(token);
    Promise.all([fetchLearnerDashboard(token), api.doubts(), api.meetings(), api.notices()]).then(
      ([dash, d, m, n]) => {
        if (cancelled) return;
        setPrograms(dash.enrollments.map((e) => ({ batchId: e.batchId, label: e.courseTitle })));
        setDoubts(d.doubts);
        setMeetings(m.meetings);
        setNotices(n.notices);
        setFailed(false);
      },
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [token, attempt]);

  const header = (
    <div className="mb-8">
      <Link href="/dashboard" className="text-sm font-semibold text-muted hover:text-foreground">
        ← My classes
      </Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Doubts & PTM</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Stuck on a question after class? Ask the teacher here. Parents can also book a parent-teacher meeting and read class notices.
      </p>
    </div>
  );

  if (failed) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 lg:px-8">
        {header}
        <div role="alert" className="rounded-3xl border border-dashed border-border-soft bg-surface-subtle/50 px-6 py-10 text-center">
          <p className="font-semibold text-foreground">We couldn&apos;t load this page.</p>
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="mt-4 inline-flex h-11 items-center rounded-full bg-orange-500 px-6 text-sm font-bold text-white hover:bg-orange-600">
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!programs || !doubts || !meetings || !notices) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 lg:px-8">
        {header}
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 lg:px-8">
        {header}
        <div className="rounded-3xl border border-dashed border-border-soft bg-surface-subtle/50 px-6 py-12 text-center">
          <span aria-hidden className="text-4xl">
            🙋
          </span>
          <p className="mt-3 font-display text-xl font-extrabold text-foreground">Doubts and PTMs come with a program</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">Book a live demo class to meet our teachers. Once your child joins a batch, you can ask doubts and book meetings here.</p>
          <button type="button" onClick={openPicker} className="mt-6 inline-flex h-12 items-center rounded-full bg-orange-500 px-8 text-sm font-bold text-white hover:bg-orange-600">
            Book a demo class
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      {header}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="min-w-0 space-y-6">
          <AskDoubt
            token={token}
            programs={programs}
            onAsked={(d) => {
              setDoubts((list) => [d, ...(list ?? [])]);
              message.success("Question sent! Your teacher will reply here.");
            }}
          />
          <Card title="My questions" hint="Teachers usually reply within a day.">
            {doubts.length === 0 ? (
              <p className="rounded-2xl bg-surface-subtle px-4 py-6 text-center text-sm text-muted">No questions yet. Ask your first one above!</p>
            ) : (
              <ul className="space-y-3">
                {doubts.map((d) => (
                  <li key={d.id} className="rounded-2xl border border-border-soft p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-sky-700">{d.subject}</span>
                      <span className="text-muted">{whenFmt.format(new Date(d.askedAt))}</span>
                      <span className={cn("ml-auto rounded-full px-2.5 py-0.5", d.answeredAt ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800")}>
                        {d.answeredAt ? "Answered" : "Waiting for reply"}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line break-words text-sm text-foreground">{d.text}</p>
                    {d.answeredAt ? (
                      <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-950">
                        <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{d.answeredBy || "Teacher"} replied</p>
                        <p className="mt-1 whitespace-pre-line break-words">{d.answer}</p>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="min-w-0 space-y-6">
          <Meetings token={token} meetings={meetings} onChange={() => void loadMeetings()} />
          <Card title="Notices" hint="Updates from the school about classes, holidays and PTMs.">
            {notices.length === 0 ? (
              <p className="rounded-2xl bg-surface-subtle px-4 py-6 text-center text-sm text-muted">No notices right now.</p>
            ) : (
              <ul className="space-y-3">
                {notices.map((n) => (
                  <li key={n.id} className="rounded-2xl border border-border-soft p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 font-bold text-foreground">📢 {n.title}</p>
                      <span className="shrink-0 text-xs font-semibold text-muted">{dayFmt.format(new Date(n.at))}</span>
                    </div>
                    {n.body ? <p className="mt-1.5 whitespace-pre-line break-words text-sm text-muted">{n.body}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function AskDoubt({ token, programs, onAsked }: { token: string; programs: Program[]; onAsked: (d: Doubt) => void }) {
  const [batchId, setBatchId] = useState(programs[0]!.batchId);
  const [subject, setSubject] = useState<string>("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = Boolean(subject) && text.trim().length >= 3;

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError("");
    try {
      const { doubt } = await supportApi(token).askDoubt({ batchId, subject, text: text.trim() });
      onAsked(doubt);
      setText("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not send your question. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="Ask a doubt" hint="Type the question the way you would ask in class. Add the page or question number if it is from a book.">
      {programs.length > 1 ? (
        <label className="mb-4 block text-sm font-semibold text-foreground">
          Program
          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border-soft bg-background px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {programs.map((p) => (
              <option key={p.batchId} value={p.batchId}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <p className="text-sm font-semibold text-foreground">Subject</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Subject">
        {SUBJECTS.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={subject === s}
            onClick={() => setSubject(s)}
            className={cn(
              "min-h-10 rounded-full border-2 px-4 text-sm font-semibold transition",
              subject === s ? "border-primary bg-primary text-primary-foreground" : "border-border-soft bg-card text-foreground hover:border-primary/50",
            )}
          >
            {s}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-sm font-semibold text-foreground">
        Your question
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 1000))}
          rows={4}
          placeholder="e.g. Why is 1/2 bigger than 1/3 when 3 is bigger than 2?"
          className="mt-1.5 w-full resize-y rounded-xl border border-border-soft bg-background px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>{subject ? "" : "Pick a subject first"}</span>
        <span>{text.length} / 1000</span>
      </div>
      {error ? (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        disabled={!ready || busy}
        onClick={() => void submit()}
        className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
      >
        {busy ? "Sending…" : "Send to teacher"}
      </button>
    </Card>
  );
}

function Meetings({ token, meetings, onChange }: { token: string; meetings: ParentMeeting[]; onChange: () => void }) {
  const { message, modal } = App.useApp();
  const [busyId, setBusyId] = useState("");
  const mine = meetings.find((m) => m.mine && Date.parse(m.startsAt) + m.durationMinutes * 60_000 > Date.now());
  const open = meetings.filter((m) => !m.mine && Date.parse(m.startsAt) > Date.now());

  const act = async (id: string, kind: "book" | "cancel") => {
    setBusyId(id);
    try {
      await supportApi(token)[kind](id);
      message.success(kind === "book" ? "Meeting booked! The link appears here." : "Meeting cancelled.");
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusyId("");
      onChange();
    }
  };

  return (
    <Card title="Parent-teacher meeting" hint="A short video call with your child's mentor about progress.">
      {mine ? (
        <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Your meeting</p>
          <p className="mt-1 font-display text-lg font-extrabold text-emerald-950">{whenFmt.format(new Date(mine.startsAt))}</p>
          <p className="text-sm text-emerald-900">
            {mine.durationMinutes} min{mine.teacherName ? ` with ${mine.teacherName}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {mine.meetUrl ? (
              <a href={mine.meetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-full bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700 hover:text-white">
                Join meeting
              </a>
            ) : (
              <span className="text-sm text-emerald-900">The meeting link comes here before the meeting.</span>
            )}
            {Date.parse(mine.startsAt) > Date.now() ? (
              <button
                type="button"
                disabled={busyId === mine.id}
                onClick={() =>
                  modal.confirm({
                    title: "Cancel this meeting?",
                    content: "The time is given back so another parent can book it.",
                    okText: "Cancel meeting",
                    cancelText: "Keep it",
                    okButtonProps: { danger: true },
                    onOk: () => act(mine.id, "cancel"),
                  })
                }
                className="inline-flex h-10 items-center rounded-full border border-emerald-300 bg-white px-5 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </div>
      ) : open.length === 0 ? (
        <p className="rounded-2xl bg-surface-subtle px-4 py-6 text-center text-sm text-muted">No meeting times are open right now. Your mentor adds times before each PTM.</p>
      ) : (
        <ul className="space-y-2">
          {open.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border-soft px-4 py-3">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">{whenFmt.format(new Date(m.startsAt))}</p>
                <p className="truncate text-xs text-muted">
                  {m.durationMinutes} min{m.teacherName ? ` · ${m.teacherName}` : ""}
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => void act(m.id, "book")}
                className="inline-flex h-10 shrink-0 items-center rounded-full bg-orange-500 px-5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {busyId === m.id ? "Booking…" : "Book"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

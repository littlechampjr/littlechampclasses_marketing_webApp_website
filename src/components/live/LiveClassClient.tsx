"use client";

import { ArrowLeftOutlined, ReloadOutlined } from "@ant-design/icons";
import { DisconnectReason } from "livekit-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { useNow } from "@/hooks/useNow";
import { liveApi, type LiveApi, type LiveClassStatus, type LiveJoinResponse } from "@/lib/api/live";
import { ApiError } from "@/lib/api/types";
import { formatCountdown } from "@/lib/format-duration";
import { useAuth } from "@/providers/AuthProvider";
import { ClassMaterials } from "./ClassMaterials";
import { ClassRoomView } from "./ClassRoomView";
import { RatingStars } from "./RatingStars";
import type { ClassroomExit } from "./useLearnerClassroom";

const LOBBY_POLL_MS = 5_000;
const UPCOMING_POLL_MS = 30_000;

type Connected = LiveJoinResponse & { connection: { url: string; token: string } };

type View =
  | { kind: "loading" }
  | { kind: "error"; title: string; text: string; canRetry: boolean }
  | { kind: "waiting"; join: LiveJoinResponse }
  | { kind: "live"; join: Connected }
  | { kind: "ended"; join: LiveJoinResponse }
  | { kind: "dropped"; join: LiveJoinResponse; text: string };

const isConnected = (j: LiveJoinResponse): j is Connected => j.connection !== null;

function errorView(e: unknown): Extract<View, { kind: "error" }> {
  if (e instanceof ApiError) {
    if (e.status === 403) return { kind: "error", title: "You can't join this class", text: e.message, canRetry: false };
    if (e.status === 404 || e.status === 400) {
      return { kind: "error", title: "Class not found", text: "This class link is not valid any more.", canRetry: false };
    }
    if (e.status === 401) return { kind: "error", title: "Please sign in again", text: e.message, canRetry: false };
    if (e.status < 500 && e.status !== 429) return { kind: "error", title: "Could not open the class", text: e.message, canRetry: true };
  }
  return {
    kind: "error",
    title: "Could not open the class",
    text: "Check your internet connection and try again.",
    canRetry: true,
  };
}

/** Learner's live class: lobby → live room → finished, all decided by the server. */
export function LiveClassClient({ sessionId }: { sessionId: string }) {
  const { token, user, loading } = useAuth();
  const router = useRouter();
  const api = useMemo(() => (token ? liveApi(token) : null), [token]);
  const [view, setView] = useState<View>({ kind: "loading" });
  const [attended, setAttended] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const applyJoin = useCallback((r: LiveJoinResponse) => {
    if (!mounted.current) return;
    if (r.phase === "ended") setView({ kind: "ended", join: r });
    else if (isConnected(r)) {
      setAttended(true);
      setView({ kind: "live", join: r });
    } else setView({ kind: "waiting", join: r });
  }, []);

  const applyJoinError = useCallback((e: unknown) => {
    if (!mounted.current) return;
    const next = errorView(e);
    // A child already waiting keeps waiting through a network blip.
    setView((v) => (next.canRetry && v.kind === "waiting" ? v : next));
  }, []);

  const join = useCallback(
    () => (api ? api.join(sessionId).then(applyJoin, applyJoinError) : Promise.resolve()),
    [api, sessionId, applyJoin, applyJoinError],
  );

  useEffect(() => {
    if (!api) return;
    api.join(sessionId).then(applyJoin, applyJoinError);
  }, [api, sessionId, applyJoin, applyJoinError]);

  // In the lobby, ask again until the teacher starts.
  const waitingPhase = view.kind === "waiting" ? view.join.phase : null;
  useEffect(() => {
    if (!waitingPhase) return;
    const t = setInterval(() => void join(), waitingPhase === "lobby" ? LOBBY_POLL_MS : UPCOMING_POLL_MS);
    return () => clearInterval(t);
  }, [waitingPhase, join]);

  /**
   * The server decides what a disconnect meant: class over, removed, or just the network.
   * It never rejoins by itself, or the same child in two tabs would keep pushing each other out.
   */
  const onExit = useCallback(
    async (exit: ClassroomExit) => {
      if (!api || !mounted.current) return;
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      if (exit.kind === "ended") {
        setView((v) => (v.kind === "live" ? { kind: "ended", join: { ...v.join, phase: "ended", connection: null } } : v));
        return;
      }
      try {
        const r = await api.join(sessionId);
        if (!mounted.current) return;
        if (r.phase === "ended") setView({ kind: "ended", join: r });
        else
          setView({
            kind: "dropped",
            join: r,
            text:
              exit.reason === DisconnectReason.DUPLICATE_IDENTITY
                ? "This class was opened in another tab or on another device."
                : "Your internet connection dropped for a moment.",
          });
      } catch (e) {
        if (mounted.current) setView(errorView(e));
      }
    },
    [api, sessionId],
  );

  const leave = useCallback(() => router.push("/dashboard"), [router]);

  if (loading) return <Centered><Spinner label="Loading…" /></Centered>;
  if (!token || !api) {
    return (
      <LightShell>
        <Card>
          <Emoji>🔐</Emoji>
          <h1 className="font-display text-2xl font-extrabold text-foreground">Sign in to join your class</h1>
          <p className="mt-2 text-muted">Use the mobile number you enrolled with.</p>
          <Link
            href={`/login?returnTo=${encodeURIComponent(`/live/${sessionId}`)}`}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-6 font-bold text-primary-foreground shadow-md shadow-primary/20"
          >
            Login / Register
          </Link>
        </Card>
      </LightShell>
    );
  }

  switch (view.kind) {
    case "loading":
      return <Centered><Spinner label="Opening your class…" /></Centered>;
    case "error":
      return (
        <LightShell>
          <Card>
            <Emoji>{view.canRetry ? "📡" : "🚪"}</Emoji>
            <h1 className="font-display text-2xl font-extrabold text-foreground">{view.title}</h1>
            <p className="mt-2 text-muted">{view.text}</p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              {view.canRetry ? (
                <PrimaryButton
                  onClick={() => {
                    setView({ kind: "loading" });
                    void join();
                  }}
                >
                  <ReloadOutlined aria-hidden /> Try again
                </PrimaryButton>
              ) : null}
              <BackLink />
            </div>
          </Card>
        </LightShell>
      );
    case "waiting":
      return <Lobby join={view.join} />;
    case "dropped":
      return (
        <LightShell>
          <Card>
            <Emoji>📶</Emoji>
            <h1 className="font-display text-2xl font-extrabold text-foreground">You left the class</h1>
            <p className="mt-2 text-muted">{view.text} The class is still on, so you can jump back in.</p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <PrimaryButton
                onClick={() => {
                  setView({ kind: "loading" });
                  void join();
                }}
              >
                Join again
              </PrimaryButton>
              <BackLink />
            </div>
          </Card>
        </LightShell>
      );
    case "ended":
      return <Ended api={api} join={view.join} attendedNow={attended} />;
    case "live":
      return (
        <ClassRoomView
          key={view.join.connection.token}
          api={api}
          join={view.join}
          myId={user?.id ?? ""}
          myName={user?.childName?.trim() || "Learner"}
          onExit={(e) => void onExit(e)}
          onLeave={leave}
        />
      );
  }
}

/** Google Calendar "add event" link, so a parent gets the phone's own reminder before class. */
function calendarLink(s: LiveJoinResponse["session"]): string {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = Date.parse(s.startsAt);
  const end = start + Math.max(15, s.durationMinutes || 60) * 60_000;
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/live/${encodeURIComponent(s.id)}`;
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `Little Champ Junior: ${s.title}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `${s.subject}${s.teacherName ? ` with ${s.teacherName}` : ""}. Join here 10 minutes early: ${url}`,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

function Lobby({ join }: { join: LiveJoinResponse }) {
  const now = useNow(1000);
  const left = Math.max(0, Math.round((Date.parse(join.session.startsAt) - now) / 1000));
  const opensIn = Math.max(0, left - 10 * 60);
  const s = join.session;
  return (
    <LightShell>
      <Card wide>
        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20 [animation-duration:2.4s]" aria-hidden />
          <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-primary text-4xl shadow-lg shadow-primary/30" aria-hidden>
            🎒
          </span>
        </div>
        <p className="text-sm font-bold uppercase tracking-wider text-accent">{s.subject}</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-3xl">{s.title}</h1>
        {s.teacherName ? <p className="mt-1 text-muted">with {s.teacherName}</p> : null}

        <div className="mt-6 rounded-2xl bg-surface-subtle px-5 py-5 ring-1 ring-primary/15" role="status" aria-live="polite">
          {join.phase === "upcoming" ? (
            <>
              <p className="text-sm font-semibold text-muted">Class starts in</p>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-primary">{formatCountdown(left)}</p>
              <p className="mt-2 text-sm text-muted">
                The waiting room opens 10 minutes before class{opensIn > 0 ? ` (in ${formatCountdown(opensIn)})` : ""}.
              </p>
              {opensIn > 0 ? (
                <a
                  href={calendarLink(s)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full border-2 border-primary/40 bg-card px-5 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
                >
                  📅 Add to calendar
                  <span className="sr-only">(opens Google Calendar in a new tab)</span>
                </a>
              ) : null}
            </>
          ) : (
            <>
              <p className="font-display text-xl font-extrabold text-foreground">
                {left > 0 ? (
                  <>
                    Starts in <span className="tabular-nums text-primary">{formatCountdown(left)}</span>
                  </>
                ) : (
                  "Waiting for your teacher…"
                )}
              </p>
              <p className="mt-1 text-sm text-muted">Stay on this page. The class opens by itself when your teacher starts.</p>
            </>
          )}
        </div>

        <ul className="mt-6 grid gap-2 text-left text-sm text-foreground/85 sm:grid-cols-3">
          {[
            ["🎧", "Use earphones for clear sound"],
            ["📒", "Keep a notebook and pencil ready"],
            ["✋", "Raise your hand to ask out loud"],
          ].map(([icon, text]) => (
            <li key={text} className="flex items-center gap-2 rounded-xl border border-border-soft bg-card px-3 py-2.5">
              <span aria-hidden className="text-lg">
                {icon}
              </span>
              {text}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <BackLink />
        </div>
      </Card>
    </LightShell>
  );
}

function Ended({ api, join, attendedNow }: { api: LiveApi; join: LiveJoinResponse; attendedNow: boolean }) {
  const [status, setStatus] = useState<LiveClassStatus | null>(null);
  const id = join.session.id;
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      api.statuses([id]).then(
        (r) => !cancelled && setStatus(r.statuses[id] ?? null),
        () => undefined,
      );
    void load();
    // The teacher often adds the recording and notes a little after class.
    const t = setInterval(() => void load(), 60_000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [api, id]);
  useEffect(() => {
    document.title = `${join.session.title} · Class finished`;
  }, [join.session.title]);

  const canRate = attendedNow || Boolean(status?.attended);
  return (
    <LightShell>
      <Card wide>
        <Emoji>{canRate ? "🎉" : "📚"}</Emoji>
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          {canRate ? "Class finished. Great job!" : "This class has finished"}
        </h1>
        <p className="mt-1 text-muted">{join.session.title}</p>
        {canRate ? (
          <div className="mx-auto mt-6 w-fit rounded-2xl bg-surface-subtle px-5 py-4 ring-1 ring-primary/15">
            <p className="mb-2 font-display font-bold text-foreground">How was your class?</p>
            <RatingStars key={status?.rating ?? "none"} sessionId={id} value={status?.rating ?? null} size="lg" center />
          </div>
        ) : null}
        <div className="mx-auto mt-6 max-w-sm text-left">
          {status ? (
            status.recordingUrl || status.attachments.length ? (
              <ClassMaterials title={join.session.title} recordingUrl={status.recordingUrl} attachments={status.attachments} />
            ) : (
              <p className="text-center text-sm text-muted">The recording and class notes will appear here and on your dashboard once your teacher adds them.</p>
            )
          ) : null}
        </div>
        <div className="mt-6">
          <BackLink primary />
        </div>
      </Card>
    </LightShell>
  );
}

/* ───────────── Layout helpers ───────────── */

function LightShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border-soft bg-card/95 px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center">
          <Logo />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}

function Card({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-[1.75rem] border border-border-soft bg-card px-6 py-8 text-center shadow-[0_24px_60px_-30px_rgba(249,115,22,0.45)] sm:px-10 sm:py-10`}
    >
      {children}
    </div>
  );
}

function Emoji({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 text-5xl" aria-hidden>
      {children}
    </p>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex min-h-dvh items-center justify-center p-6">{children}</div>;
}

function Spinner({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-muted" role="status">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" aria-hidden />
      {label}
    </div>
  );
}

function PrimaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:opacity-95"
    >
      {children}
    </button>
  );
}

function BackLink({ primary = false }: { primary?: boolean }) {
  return (
    <Link
      href="/dashboard"
      className={
        primary
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:opacity-95"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-border-soft px-6 font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
      }
    >
      <ArrowLeftOutlined aria-hidden /> Back to dashboard
    </Link>
  );
}

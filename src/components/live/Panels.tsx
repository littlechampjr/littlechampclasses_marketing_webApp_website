"use client";

import { AudioMutedOutlined, AudioOutlined, CheckCircleFilled, CloseOutlined, SendOutlined, TrophyOutlined } from "@ant-design/icons";
import type { Participant, Room } from "livekit-client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LiveApi, LiveLeaderboard, LivePollResult } from "@/lib/api/live";
import { cn } from "@/lib/cn";
import { HandIcon } from "./icons";
import { errorText, isTeacherParticipant, type ActivePoll, type Classroom } from "./useLearnerClassroom";

const AVATAR_BG = ["bg-orange-500", "bg-sky-500", "bg-emerald-500", "bg-violet-500", "bg-pink-500", "bg-amber-500"];
const avatarBg = (id: string) => AVATAR_BG[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_BG.length]!;
const secs = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

function Avatar({ id, name, small = false }: { id: string; name: string; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white",
        small ? "h-8 w-8 text-sm" : "h-10 w-10 text-base",
        avatarBg(id),
      )}
    >
      {(name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function PanelHeading({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-extrabold text-white">{children}</h2>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <CloseOutlined />
        </button>
      ) : null}
    </div>
  );
}

/* ───────────────────────────── Chat ───────────────────────────── */

export function ChatPanel({ cls, myId }: { cls: Classroom; myId: string }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const stick = useRef(true);
  const count = cls.messages.length;

  useEffect(() => {
    const el = list.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [count]);

  const send = async () => {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      await cls.send(value);
      setText("");
      stick.current = true;
    } catch (e) {
      // The server says why: chat paused, a link, a phone number, too fast…
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ol
        ref={list}
        aria-label="Class chat"
        aria-live="polite"
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
        }}
        className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-4 py-4"
      >
        {count === 0 ? (
          <li className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center text-sm text-white/55">
            <span className="text-3xl" aria-hidden>
              💬
            </span>
            Say hello or ask your question here!
          </li>
        ) : null}
        {cls.messages.map((m) => {
          const mine = m.userId === myId;
          const teacher = m.role === "teacher";
          return (
            <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-[0.94rem] leading-snug break-words",
                  mine
                    ? "rounded-br-md bg-primary text-white"
                    : teacher
                      ? "rounded-bl-md border-l-4 border-amber-400 bg-[#26305a] text-white"
                      : "rounded-bl-md bg-[#1f2850] text-white",
                )}
              >
                {mine ? null : (
                  <p className={cn("mb-0.5 text-xs font-bold", teacher ? "text-amber-300" : "text-sky-300")}>
                    {m.name}
                    {teacher ? " · Teacher" : ""}
                  </p>
                )}
                <p>{m.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-white/10 p-3">
        {cls.chatEnabled ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <label htmlFor="class-chat-input" className="sr-only">
              Chat message
            </label>
            <input
              id="class-chat-input"
              value={text}
              maxLength={300}
              autoComplete="off"
              placeholder="Type your question…"
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "class-chat-error" : undefined}
              className="h-11 min-w-0 flex-1 rounded-full border border-white/10 bg-[#1f2850] px-4 text-[0.95rem] text-white placeholder:text-white/45 focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!text.trim() || busy}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition hover:brightness-110 disabled:opacity-40"
            >
              <SendOutlined />
            </button>
          </form>
        ) : (
          <p className="rounded-xl bg-white/5 px-3 py-2.5 text-center text-sm font-semibold text-white/70">
            ⏸️ Your teacher has paused the chat for now
          </p>
        )}
        {error ? (
          <p id="class-chat-error" role="alert" className="mt-2 px-1 text-sm font-semibold text-rose-300">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ───────────────────────────── People ───────────────────────────── */

export function PeoplePanel({ room, cls, myId }: { room: Room; cls: Classroom; myId: string }) {
  const people: Participant[] = [room.localParticipant, ...room.remoteParticipants.values()];
  const hand = (id: string) => cls.hands.find((h) => h.userId === id)?.status;
  const weight = (p: Participant) => (isTeacherParticipant(p) ? 0 : p.identity === myId ? 1 : hand(p.identity) ? 2 : 3);
  const sorted = [...people].sort((a, b) => weight(a) - weight(b) || (a.name ?? "").localeCompare(b.name ?? ""));
  return (
    <ul aria-label="People in class" className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-3">
      {sorted.map((p) => {
        const teacher = isTeacherParticipant(p);
        const status = hand(p.identity);
        const me = p.identity === myId;
        return (
          <li
            key={p.identity}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2",
              p.isSpeaking ? "bg-emerald-500/15 ring-1 ring-emerald-400/60" : "bg-white/[0.04]",
            )}
          >
            <Avatar id={p.identity} name={p.name ?? ""} small />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {me ? `${p.name || "You"} (you)` : p.name || "Learner"}
              </p>
              {teacher ? <p className="text-xs font-semibold text-amber-300">Teacher</p> : null}
            </div>
            {status === "raised" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                <HandIcon className="h-3.5 w-3.5" /> Hand up
              </span>
            ) : null}
            {p.isMicrophoneEnabled ? (
              <AudioOutlined className="text-emerald-400" aria-label="Microphone on" />
            ) : teacher ? (
              <AudioMutedOutlined className="text-white/40" aria-label="Microphone off" />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────────────────────── Leaderboard ───────────────────────────── */

const MEDAL = ["bg-amber-400 text-amber-950", "bg-slate-300 text-slate-900", "bg-orange-400 text-orange-950"];

function RankRow({ rank, name, sub, right, me }: { rank: number; name: string; sub?: string; right: string; me: boolean }) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5",
        me ? "bg-primary/20 ring-1 ring-primary/70" : "bg-white/[0.04]",
      )}
    >
      <span
        className={cn(
          "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
          MEDAL[rank - 1] ?? "bg-white/10 text-white",
        )}
      >
        {rank}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-white">{me ? "You" : name}</p>
        {sub ? <p className="text-xs text-white/55">{sub}</p> : null}
      </div>
      <span className="text-sm font-bold tabular-nums text-white/80">{right}</span>
    </li>
  );
}

export function LeaderboardPanel({
  api,
  sessionId,
  myId,
  refreshKey,
}: {
  api: LiveApi;
  sessionId: string;
  myId: string;
  /** Changes after each quiz result, to load the new standings. */
  refreshKey: number;
}) {
  const [data, setData] = useState<LiveLeaderboard | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    api.leaderboard(sessionId).then(
      (d) => {
        if (cancelled) return;
        setData(d);
        setError("");
      },
      (e: unknown) => !cancelled && setError(errorText(e)),
    );
    return () => {
      cancelled = true;
    };
  }, [api, sessionId, refreshKey]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
      {error && !data ? <p className="text-sm text-white/60">{error}</p> : null}
      {!data && !error ? <p className="text-sm text-white/60">Loading the leaderboard…</p> : null}
      {data && data.top.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-white/60">
          <TrophyOutlined className="text-3xl text-amber-300" />
          Answer your teacher&apos;s quick questions to get on the board!
        </div>
      ) : null}
      {data && data.top.length > 0 ? (
        <>
          {data.me ? (
            <dl className="mb-4 grid grid-cols-4 gap-1 rounded-2xl bg-white/[0.06] p-3 text-center">
              {[
                ["Rank", `#${data.me.rank}`],
                ["Tried", `${data.me.attempted}/${data.totalPolls}`],
                ["Correct", String(data.me.correct)],
                ["Avg. time", secs(data.me.avgTimeMs)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[0.7rem] font-semibold uppercase tracking-wide text-white/50">{k}</dt>
                  <dd className="font-display text-base font-extrabold text-white">{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <ol className="space-y-1.5" aria-label="Class leaderboard">
            {data.top.map((r) => (
              <RankRow
                key={r.userId}
                rank={r.rank}
                name={r.name}
                sub={`${r.correct} correct of ${r.attempted}`}
                right={secs(r.avgTimeMs)}
                me={r.userId === myId}
              />
            ))}
            {data.me && data.me.rank > data.top.length ? (
              <RankRow rank={data.me.rank} name="You" sub={`${data.me.correct} correct of ${data.me.attempted}`} right={secs(data.me.avgTimeMs)} me />
            ) : null}
          </ol>
        </>
      ) : null}
    </div>
  );
}

/* ───────────────────────────── Quiz ───────────────────────────── */

/** Give it `key={poll.id}`: the picked option belongs to one question. */
export function PollCard({ poll, onAnswer }: { poll: ActivePoll; onAnswer: (index: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((poll.deadline - now) / 1000));
  const total = Math.max(1, poll.durationSec);
  const closed = poll.locked || left === 0;
  const chosen = poll.chosen ?? picked;

  return (
    <section aria-labelledby="quiz-title" className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="quiz-title" className="font-display text-lg font-extrabold text-white">
          ⚡ Quick question
        </h2>
        <span
          role="timer"
          aria-label={`${left} seconds left`}
          className={cn(
            "rounded-full px-3 py-1 font-display text-sm font-extrabold tabular-nums text-white",
            left <= 5 && !poll.locked ? "bg-red-600" : "bg-white/10",
          )}
        >
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 ease-linear"
          style={{ width: `${Math.min(100, (left / total) * 100)}%` }}
        />
      </div>
      <p className="text-[1.02rem] font-semibold leading-snug text-white">
        {poll.question || "Look at your teacher's board and choose your answer"}
      </p>
      <div role="radiogroup" aria-labelledby="quiz-title" className="space-y-2">
        {poll.options.map((option, i) => {
          const on = chosen === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={closed}
              onClick={() => setPicked(i)}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left font-semibold text-white transition",
                on ? "border-primary bg-primary/20" : "border-white/12 bg-white/[0.04] hover:border-white/30",
                closed && !on && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
                  on ? "bg-primary text-white" : "bg-white/10 text-white/80",
                )}
                aria-hidden
              >
                {LETTERS[i]}
              </span>
              <span className="min-w-0 flex-1 break-words">{option}</span>
            </button>
          );
        })}
      </div>
      {poll.locked ? (
        <p className="rounded-xl bg-emerald-500/15 px-3 py-2.5 text-center text-sm font-bold text-emerald-300" role="status">
          Answer sent! The result comes when the time is up.
        </p>
      ) : left === 0 ? (
        <p className="text-center text-sm font-bold text-white/60" role="status">
          Time is up!
        </p>
      ) : (
        <button
          type="button"
          disabled={picked === null}
          onClick={() => picked !== null && onAnswer(picked)}
          className="h-12 w-full rounded-2xl bg-primary font-display text-base font-extrabold text-white shadow-lg shadow-primary/25 transition hover:brightness-110 disabled:opacity-40"
        >
          Lock my answer
        </button>
      )}
    </section>
  );
}

export function ResultCard({
  result,
  myId,
  onClose,
  onLeaderboard,
}: {
  result: LivePollResult;
  myId: string;
  onClose: () => void;
  onLeaderboard: () => void;
}) {
  const me = result.me;
  const total = Math.max(1, result.counts.reduce((a, b) => a + b, 0));
  return (
    <section aria-labelledby="result-title" className="space-y-4 p-4">
      <PanelHeading onClose={onClose}>
        <span id="result-title">{me?.correct ? "🎉 Well done, that's right!" : me ? "Good try! Here's the answer" : "Here's the answer"}</span>
      </PanelHeading>
      {result.question ? <p className="text-sm font-semibold text-white/80">{result.question}</p> : null}
      <ul className="space-y-1.5">
        {result.options.map((o, i) => {
          const correct = i === result.correctIndex;
          const mine = me?.optionIndex === i;
          const share = ((result.counts[i] ?? 0) / total) * 100;
          return (
            <li
              key={i}
              className={cn(
                "relative overflow-hidden rounded-xl border-2 px-3 py-2",
                correct ? "border-emerald-400" : mine ? "border-rose-400/70" : "border-white/10",
              )}
            >
              <span
                aria-hidden
                className={cn("absolute inset-y-0 left-0", correct ? "bg-emerald-500/20" : "bg-white/[0.06]")}
                style={{ width: `${share}%` }}
              />
              <span className="relative flex items-center gap-2 text-sm font-semibold text-white">
                <span className="text-white/60">{LETTERS[i]}.</span>
                <span className="min-w-0 flex-1 break-words">{o}</span>
                {correct ? <CheckCircleFilled className="text-emerald-400" aria-label="Correct answer" /> : null}
                {mine ? <span className="rounded-full bg-white/10 px-2 text-[0.7rem] font-bold">You</span> : null}
                <span className="tabular-nums text-white/60">{Math.round(share)}%</span>
              </span>
            </li>
          );
        })}
      </ul>
      {me ? (
        me.correct ? (
          <p className="text-sm font-semibold text-emerald-300">
            You answered in {secs(me.timeMs)}
            {me.rank ? ` and were #${me.rank} to get it right` : ""}.
          </p>
        ) : null
      ) : (
        <p className="text-sm text-white/60">You did not answer this one. Try the next question!</p>
      )}
      {result.fastest.length > 0 ? (
        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-white/50">Fastest correct answers</h3>
          <ol className="space-y-1.5">
            {result.fastest.map((f) => (
              <RankRow key={f.userId} rank={f.rank} name={f.name} right={secs(f.timeMs)} me={f.userId === myId} />
            ))}
          </ol>
        </div>
      ) : (
        <p className="text-sm text-white/60">Nobody got this one. Your teacher will explain it.</p>
      )}
      <button
        type="button"
        onClick={onLeaderboard}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-400/70 font-bold text-amber-200 transition hover:bg-amber-400/10"
      >
        <TrophyOutlined /> See class leaderboard
      </button>
    </section>
  );
}

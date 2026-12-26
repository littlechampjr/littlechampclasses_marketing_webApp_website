import { apiFetch } from "./client";

/**
 * Learner side of live classes (`/api/live`). Audio/video runs on LiveKit; every class event
 * (chat, hands, polls) goes through these routes first and comes back as a LiveKit data message.
 */

export type LivePhase = "upcoming" | "lobby" | "live" | "ended";

export type LiveAttachment = { title: string; url: string };

export type LiveClassStatus = {
  phase: LivePhase;
  recordingUrl: string;
  attachments: LiveAttachment[];
  attended: boolean;
  rating: number | null;
};

export type LiveSessionInfo = {
  id: string;
  title: string;
  subject: string;
  teacherName: string;
  startsAt: string;
  durationMinutes: number;
};

export type LiveJoinResponse = {
  phase: LivePhase;
  session: LiveSessionInfo;
  /** Null until the teacher starts: wait in the lobby and ask again. */
  connection: { url: string; token: string } | null;
  chatEnabled?: boolean;
};

export type LiveChatMessage = {
  id: string;
  userId: string;
  name: string;
  role: "teacher" | "student";
  text: string;
  at?: string;
};

export type HandStatus = "raised" | "speaking" | "lowered";
export type LiveHand = { userId: string; name: string; status: HandStatus };

export type LivePoll = {
  id: string;
  question: string;
  options: string[];
  durationSec: number;
  /** Relative to now, so a wrong device clock does not break the countdown. */
  remainingMs: number;
};

export type LiveClassState = {
  phase: LivePhase;
  chatEnabled: boolean;
  messages: LiveChatMessage[];
  hands: LiveHand[];
  poll: (LivePoll & { answered: boolean }) | null;
};

export type LivePollResult = {
  pollId: string;
  question: string;
  options: string[];
  correctIndex: number;
  counts: number[];
  fastest: { rank: number; userId: string; name: string; timeMs: number }[];
  me: { optionIndex: number; correct: boolean; timeMs: number; rank: number | null } | null;
};

export type LiveLeaderRow = {
  rank: number;
  userId: string;
  name: string;
  attempted: number;
  correct: number;
  avgTimeMs: number;
};
export type LiveLeaderboard = { totalPolls: number; top: LiveLeaderRow[]; me: LiveLeaderRow | null };

/** Events the server broadcasts on the LiveKit data channel, topic `class`. */
export type LiveClassEvent =
  | { type: "chat"; message: LiveChatMessage }
  | { type: "chat_deleted"; messageId: string }
  | ({ type: "hand" } & LiveHand)
  | { type: "poll_started"; poll: LivePoll }
  | { type: "poll_closed"; pollId: string }
  | { type: "settings"; chatEnabled: boolean }
  | { type: "ended" };

export const LIVE_DATA_TOPIC = "class";

export function liveApi(token: string) {
  const call = <T>(method: string, path: string, body?: unknown, extra: RequestInit = {}) =>
    apiFetch<T>(`/api/live${path}`, {
      method,
      token,
      body: body === undefined ? undefined : JSON.stringify(body),
      ...extra,
    });
  const s = (id: string) => `/sessions/${encodeURIComponent(id)}`;
  return {
    statuses: (ids: string[]) =>
      call<{ statuses: Record<string, LiveClassStatus> }>(
        "GET",
        `/status?ids=${ids.map(encodeURIComponent).join(",")}`,
      ),
    join: (id: string) => call<LiveJoinResponse>("POST", `${s(id)}/join`),
    state: (id: string) => call<LiveClassState>("GET", `${s(id)}/state`),
    /** `keepalive` lets the last beat go out while the tab is closing. */
    heartbeat: (id: string, keepalive = false) =>
      call<{ phase: LivePhase }>("POST", `${s(id)}/heartbeat`, undefined, { keepalive }),
    message: (id: string, text: string) => call<{ message: LiveChatMessage }>("POST", `${s(id)}/messages`, { text }),
    hand: (id: string, raised: boolean) => call<{ status: HandStatus }>("POST", `${s(id)}/hand`, { raised }),
    answer: (id: string, pollId: string, optionIndex: number) =>
      call<{ ok: true; timeMs: number }>("POST", `${s(id)}/polls/${encodeURIComponent(pollId)}/answer`, { optionIndex }),
    pollResult: (id: string, pollId: string) =>
      call<LivePollResult>("GET", `${s(id)}/polls/${encodeURIComponent(pollId)}/result`),
    leaderboard: (id: string) => call<LiveLeaderboard>("GET", `${s(id)}/leaderboard`),
    rate: (id: string, stars: number) => call<{ ok: true }>("POST", `${s(id)}/rating`, { stars }),
  };
}

export type LiveApi = ReturnType<typeof liveApi>;

/** The server's phase rule, used only until `/status` has answered. */
export function phaseFromClock(startsAt: string, durationMinutes: number, now = Date.now()): LivePhase {
  const start = Date.parse(startsAt);
  if (now > start + (durationMinutes + 60) * 60_000) return "ended";
  return now >= start - 10 * 60_000 ? "lobby" : "upcoming";
}

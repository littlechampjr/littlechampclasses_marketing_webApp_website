import { apiFetch } from "./client";

export type TeachPhase = "upcoming" | "lobby" | "live" | "ended";
export type Attachment = { title: string; url: string };
export type TeachSession = {
  id: string;
  batchId: string;
  title: string;
  subject: string;
  teacherName: string;
  startsAt: string;
  durationMinutes: number;
  phase: TeachPhase;
  recordingUrl: string;
  attachments: Attachment[];
};
export type ChatMessage = { id: string; userId: string; name: string; role: "teacher" | "student"; text: string };
export type Hand = { userId: string; name: string; status: "raised" | "speaking" | "lowered" };
export type LivePoll = {
  id: string;
  question: string;
  options: string[];
  durationSec: number;
  remainingMs: number;
};
export type PollResult = {
  question: string;
  options: string[];
  correctIndex: number;
  counts: number[];
  fastest: { rank: number; userId: string; name: string; timeMs: number }[];
};
export type TeachState = {
  phase: TeachPhase;
  title: string;
  chatEnabled: boolean;
  messages: ChatMessage[];
  hands: Hand[];
  attended: number;
  leaderboard: { rank: number; userId: string; name: string; correct: number; attempted: number }[];
  poll: (LivePoll & { answers: number }) | null;
};
export type ClassReport = {
  polls: number;
  attended: number;
  averageRating: number | null;
  students: { userId: string; name: string; attended: boolean; minutes: number; answered: number; correct: number; rating: number | null }[];
};
export type TeachDoubt = {
  id: string;
  subject: string;
  text: string;
  answer: string;
  answeredBy: string;
  askedAt: string;
  student: string;
  grade: number | null;
};
type ClassDetails = { title: string; subject: string; startsAt: string; durationMinutes: number };
export type ClassEvent =
  | { type: "chat"; message: ChatMessage }
  | { type: "chat_deleted"; messageId: string }
  | ({ type: "hand" } & Hand)
  | { type: "poll_started"; poll: LivePoll }
  | { type: "poll_closed"; pollId: string }
  | { type: "settings"; chatEnabled: boolean }
  | { type: "ended" };

export function teachApi(token: string) {
  const call = <T>(method: string, path: string, body?: unknown) =>
    apiFetch<T>(`/api/teach${path}`, { method, token, body: body === undefined ? undefined : JSON.stringify(body) });
  return {
    me: () => call<{ name: string }>("GET", "/me"),
    batches: () => call<{ batches: { id: string; label: string }[] }>("GET", "/batches"),
    doubts: (answered: boolean) => call<{ doubts: TeachDoubt[] }>("GET", `/doubts${answered ? "?answered=1" : ""}`),
    answerDoubt: (id: string, answer: string) => call<{ ok: true }>("POST", `/doubts/${id}/answer`, { answer }),
    sessions: () => call<{ sessions: TeachSession[] }>("GET", "/sessions"),
    create: (b: ClassDetails & { batchId: string }) => call<{ id: string }>("POST", "/sessions", b),
    update: (id: string, b: ClassDetails) => call<{ ok: true }>("PATCH", `/sessions/${id}`, b),
    cancel: (id: string) => call<{ ok: true }>("DELETE", `/sessions/${id}`),
    report: (id: string) => call<ClassReport>("GET", `/sessions/${id}/report`),
    materials: (id: string, b: { recordingUrl: string; attachments: Attachment[] }) =>
      call<{ ok: true }>("PUT", `/sessions/${id}/materials`, b),
    state: (id: string) => call<TeachState>("GET", `/sessions/${id}/state`),
    start: (id: string) =>
      call<{ connection: { url: string; token: string }; title: string }>("POST", `/sessions/${id}/start`),
    end: (id: string) => call<{ ok: true }>("POST", `/sessions/${id}/end`),
    hand: (id: string, userId: string, action: "approve" | "dismiss") =>
      call<{ status: Hand["status"] }>("POST", `/sessions/${id}/hands/${userId}`, { action }),
    remove: (id: string, userId: string) => call<{ ok: true }>("POST", `/sessions/${id}/participants/${userId}/remove`),
    message: (id: string, text: string) =>
      call<{ message: ChatMessage }>("POST", `/sessions/${id}/messages`, { text }),
    deleteMessage: (id: string, messageId: string) => call<{ ok: true }>("DELETE", `/sessions/${id}/messages/${messageId}`),
    settings: (id: string, chatEnabled: boolean) => call("PATCH", `/sessions/${id}/settings`, { chatEnabled }),
    startPoll: (id: string, b: { question: string; options: string[]; correctIndex: number; durationSec: number }) =>
      call<{ poll: LivePoll }>("POST", `/sessions/${id}/polls`, b),
    closePoll: (id: string, pollId: string) => call("POST", `/sessions/${id}/polls/${pollId}/close`),
    pollResult: (id: string, pollId: string) => call<PollResult>("GET", `/sessions/${id}/polls/${pollId}/result`),
  };
}
export type TeachApi = ReturnType<typeof teachApi>;

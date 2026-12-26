import { apiFetch } from "./client";

/** Help outside class (`/api/support`): doubts for teachers, school notices and parent-teacher meetings. */

export type Doubt = {
  id: string;
  subject: string;
  text: string;
  answer: string;
  answeredBy: string;
  answeredAt: string | null;
  askedAt: string;
};

export type Notice = { id: string; title: string; body: string; at: string };

export type ParentMeeting = {
  id: string;
  batchId: string;
  teacherName: string;
  startsAt: string;
  durationMinutes: number;
  /** True once this parent has booked the slot; then `meetUrl` is filled in. */
  mine: boolean;
  meetUrl: string;
};

export const supportApi = (token: string) => ({
  doubts: () => apiFetch<{ doubts: Doubt[] }>("/api/support/doubts", { token }),
  askDoubt: (body: { batchId: string; subject: string; text: string }) =>
    apiFetch<{ doubt: Doubt }>("/api/support/doubts", { method: "POST", token, body: JSON.stringify(body) }),
  notices: () => apiFetch<{ notices: Notice[] }>("/api/support/notices", { token }),
  meetings: () => apiFetch<{ meetings: ParentMeeting[] }>("/api/support/meetings", { token }),
  book: (id: string) => apiFetch<{ ok: true }>(`/api/support/meetings/${encodeURIComponent(id)}/book`, { method: "POST", token }),
  cancel: (id: string) => apiFetch<{ ok: true }>(`/api/support/meetings/${encodeURIComponent(id)}/cancel`, { method: "POST", token }),
});

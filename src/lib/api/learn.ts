import { apiFetch } from "./client";

/** Learner extras (`/api/learn`): weekly report card, learning streak, Fun Zone and watch time. */

export type WeekDayLabel = { ymd: string; weekdayShort: string; dateLabel: string };

export type ReportCard = {
  batch: { batchId: string; label: string };
  batches: { batchId: string; label: string }[];
  weekOffset: number;
  canGoBack: boolean;
  weekLabel: string;
  quizzes: {
    asked: number;
    answered: number;
    correct: number;
    accuracyPct: number;
    classAccuracyPct: number;
    bySubject: { subject: string; asked: number; answered: number; correct: number; accuracyPct: number }[];
  };
  learningTime: {
    totalMinutes: number;
    avgMinutesPerDay: number;
    goalMinutes: number;
    goalDays: number;
    goalPct: number;
    byDay: (WeekDayLabel & { minutes: number })[];
  };
  attendance: {
    held: number;
    attended: number;
    presentPct: number;
    classPresentPct: number;
    bySubject: { subject: string; held: number; attended: number; presentPct: number }[];
  };
  engagement: { chatMessages: number; handsRaised: number; cameOnStage: number };
  testsTaken: number;
};

/** Oldest week a report card can show (the API allows 26 weeks back). */
export const REPORT_MAX_WEEKS_BACK = 26;

export type Streak = {
  current: number;
  best: number;
  activeToday: boolean;
  minutesToday: number;
  minutesNeeded: number;
  week: { ymd: string; weekdayShort: string; active: boolean; isToday: boolean }[];
};

export type FunVideoKind = "bite" | "wonder";

export type FunVideo = {
  id: string;
  kind: FunVideoKind;
  title: string;
  subject: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationSec: number;
  publishedAt: string;
};

export type DailyChallenge = {
  id: string;
  title: string;
  subject: string;
  /** YYYY-MM-DD in the schedule time zone. */
  day: string;
  isToday: boolean;
  questionCount: number;
  durationMins: number;
  done: boolean;
  bestAccuracyPct: number | null;
  bestAttemptId: string | null;
};

export type FunZone = {
  streak: Streak;
  bites: FunVideo[];
  wonderOfTheDay: FunVideo | null;
  moreWonders: FunVideo[];
  todayChallenge: DailyChallenge | null;
  challenges: DailyChallenge[];
};

export function fetchReportCard(token: string, opts: { batchId?: string | null; weekOffset?: number } = {}) {
  const sp = new URLSearchParams();
  if (opts.batchId) sp.set("batchId", opts.batchId);
  if (opts.weekOffset) sp.set("weekOffset", String(opts.weekOffset));
  const qs = sp.toString();
  return apiFetch<ReportCard>(`/api/learn/report-card${qs ? `?${qs}` : ""}`, { method: "GET", token });
}

export function fetchFunZone(token: string) {
  return apiFetch<FunZone>("/api/learn/fun-zone", { method: "GET", token });
}

export function fetchFunVideos(token: string, kind: FunVideoKind, page: number) {
  return apiFetch<{ videos: FunVideo[]; hasMore: boolean }>(
    `/api/learn/videos?kind=${kind}&page=${page}`,
    { method: "GET", token },
  );
}

export function fetchChallenges(token: string) {
  return apiFetch<{ challenges: DailyChallenge[] }>("/api/learn/challenges", { method: "GET", token });
}

export type ActivityReport = {
  /** Seconds actually played since the last report, 1–120. */
  seconds: number;
  funVideoId?: string;
  /** First report of one viewing of a Fun Zone video, so the view counts once. */
  started?: boolean;
};

export function reportActivity(token: string, body: ActivityReport, keepalive = false) {
  return apiFetch<{ ok: true }>("/api/learn/activity", {
    method: "POST",
    token,
    body: JSON.stringify(body),
    keepalive,
  });
}

export type ClassRecording = {
  id: string;
  title: string;
  subject: string;
  teacherName: string;
  startsAt: string;
  /** e.g. "Sat, 26 Dec · 7:30 PM" */
  dayLabel: string;
  durationLabel: string;
  recordingUrl: string;
  attachments: { title: string; url: string }[];
};

/** Past classes with a recording or notes, newest first (24 a page). */
export function fetchRecordings(
  token: string,
  opts: { batchId?: string | null; subject?: string | null; page?: number } = {},
) {
  const sp = new URLSearchParams();
  if (opts.batchId) sp.set("batchId", opts.batchId);
  if (opts.subject) sp.set("subject", opts.subject);
  if (opts.page && opts.page > 1) sp.set("page", String(opts.page));
  const qs = sp.toString();
  return apiFetch<{ subjects: string[]; classes: ClassRecording[]; hasMore: boolean }>(
    `/api/learn/recordings${qs ? `?${qs}` : ""}`,
    { method: "GET", token },
  );
}

"use client";

import { ClockCircleOutlined, EnterOutlined, VideoCameraFilled } from "@ant-design/icons";
import Link from "next/link";
import { ClassMaterials } from "@/components/live/ClassMaterials";
import { RatingStars } from "@/components/live/RatingStars";
import { useNow } from "@/hooks/useNow";
import { phaseFromClock, type LiveClassStatus, type LivePhase } from "@/lib/api/live";
import type { ApiLearnerClassSession } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatCountdown } from "@/lib/format-duration";

export function sessionPhase(s: ApiLearnerClassSession, status: LiveClassStatus | undefined, now: number): LivePhase {
  return status?.phase ?? phaseFromClock(s.startsAt, s.durationMinutes, now);
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-extrabold tracking-wide text-white">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
      LIVE
    </span>
  );
}

const joinClass =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** What a learner can do with a class right now: wait, join, or catch up afterwards. */
export function ClassActions({
  session,
  status,
  compact = false,
}: {
  session: ApiLearnerClassSession;
  status: LiveClassStatus | undefined;
  compact?: boolean;
}) {
  const now = useNow(1000);
  const phase = sessionPhase(session, status, now);
  const meet = session.meetUrl?.trim() ?? "";
  const href = `/live/${encodeURIComponent(session.id)}`;
  const size = compact ? "min-h-10" : "";

  if (phase === "live") {
    return (
      <Link href={href} className={cn(joinClass, size, "bg-red-600 text-white shadow-md shadow-red-600/25 hover:bg-red-500")}>
        <VideoCameraFilled aria-hidden /> Join class now
      </Link>
    );
  }
  if (phase === "lobby") {
    const left = Math.max(0, Math.round((Date.parse(session.startsAt) - now) / 1000));
    return meet ? (
      <a
        href={meet}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(joinClass, size, "bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:opacity-95")}
      >
        <VideoCameraFilled aria-hidden /> Join on Google Meet
      </a>
    ) : (
      <Link href={href} className={cn(joinClass, size, "bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:opacity-95")}>
        <EnterOutlined aria-hidden /> Enter waiting room
        {left > 0 ? <span className="font-semibold opacity-90">· starts in {formatCountdown(left)}</span> : null}
      </Link>
    );
  }
  if (phase === "upcoming") {
    const left = Math.max(0, Math.round((Date.parse(session.startsAt) - now) / 1000));
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl bg-surface-subtle px-3 ring-1 ring-primary/15",
          compact ? "py-2" : "py-2.5",
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
          <ClockCircleOutlined className="text-primary" aria-hidden />
          Waiting room opens 10 min before
        </span>
        <span className="shrink-0 text-sm font-semibold text-muted">
          Starts in <span className="font-extrabold tabular-nums text-primary">{formatCountdown(left)}</span>
        </span>
      </div>
    );
  }
  // Ended
  const hasMaterials = Boolean(status?.recordingUrl) || (status?.attachments.length ?? 0) > 0;
  return (
    <div className="space-y-2.5">
      {hasMaterials ? (
        <ClassMaterials
          title={session.title}
          recordingUrl={status?.recordingUrl ?? ""}
          attachments={status?.attachments ?? []}
          compact={compact}
        />
      ) : (
        <p className="rounded-xl bg-zinc-100 px-3 py-2 text-center text-xs font-semibold text-muted dark:bg-white/5">
          {status ? "Class ended. Recording and notes come here once added." : "This class has ended"}
        </p>
      )}
      {status?.attended ? (
        <RatingStars key={status.rating ?? "none"} sessionId={session.id} value={status.rating} />
      ) : null}
    </div>
  );
}

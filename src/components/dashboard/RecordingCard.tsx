"use client";

import { ClockCircleOutlined } from "@ant-design/icons";
import { ClassMaterials } from "@/components/live/ClassMaterials";
import type { ClassRecording } from "@/lib/api/learn";

/** A past class in the "watch again" library: recording and notes. */
export function RecordingCard({ item }: { item: ClassRecording }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-border-soft bg-card p-4 shadow-sm transition hover:border-primary/30 dark:shadow-none">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {item.subject ? (
          <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-sky-700 dark:text-sky-200">{item.subject}</span>
        ) : null}
        <span className="text-muted">{item.dayLabel}</span>
      </div>
      <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-foreground">{item.title}</h3>
      <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
        <ClockCircleOutlined aria-hidden /> {item.durationLabel}
        {item.teacherName ? ` · ${item.teacherName}` : ""}
      </p>
      <div className="mt-auto pt-3">
        <ClassMaterials title={item.title} recordingUrl={item.recordingUrl} attachments={item.attachments} compact />
      </div>
    </article>
  );
}

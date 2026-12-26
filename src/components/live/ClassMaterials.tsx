"use client";

import { FileTextOutlined, PlayCircleFilled, RightOutlined } from "@ant-design/icons";
import { useState } from "react";
import { VideoPlayerModal } from "@/components/study-room/chapter/VideoPlayerModal";
import type { LiveAttachment } from "@/lib/api/live";
import { cn } from "@/lib/cn";

/** "Watch recording" and the class notes a teacher added after class. */
export function ClassMaterials({
  title,
  recordingUrl,
  attachments,
  compact = false,
}: {
  title: string;
  recordingUrl: string;
  attachments: LiveAttachment[];
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (!recordingUrl && attachments.length === 0) return null;
  return (
    <div className={cn("space-y-2", compact && "space-y-1.5")}>
      {recordingUrl ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl bg-primary font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:opacity-95",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            compact ? "min-h-10 px-3 text-sm" : "min-h-11 px-4",
          )}
        >
          <PlayCircleFilled aria-hidden /> Watch recording
        </button>
      ) : null}
      {attachments.length > 0 ? (
        <ul className="space-y-1.5" aria-label="Class notes">
          {attachments.map((a) => (
            <li key={a.url}>
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border border-sky-200/70 bg-sky-50 px-3 text-sm font-semibold text-sky-950 transition hover:border-sky-300 hover:bg-sky-100",
                  "dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-100",
                  compact ? "py-2" : "py-2.5",
                )}
              >
                <FileTextOutlined className="text-sky-600" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{a.title}</span>
                <span className="sr-only">(opens in a new tab)</span>
                <RightOutlined className="text-xs text-sky-700/60" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {recordingUrl ? (
        <VideoPlayerModal
          open={open}
          title={title}
          videoUrl={recordingUrl}
          eyebrow="Class recording"
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}

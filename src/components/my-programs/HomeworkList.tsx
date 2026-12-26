"use client";

import { CalendarOutlined, FileTextOutlined, RightOutlined } from "@ant-design/icons";
import type { ApiProgramHomework } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const dueFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const ymd = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);

function dueLabel(iso: string, now: Date): { text: string; tone: "late" | "soon" | "later" } {
  const due = new Date(iso);
  const days = Math.round((Date.parse(ymd(due)) - Date.parse(ymd(now))) / 864e5);
  if (days < 0) return { text: `Was due ${dueFmt.format(due)}`, tone: "late" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  return { text: `Due ${dueFmt.format(due)}`, tone: "later" };
}

/** Worksheets and tasks the teacher set, with the sheet to open and when it is due. */
export function HomeworkList({ items }: { items: ApiProgramHomework[] }) {
  const now = new Date();
  return (
    <section aria-labelledby="homework-heading" className="mb-10">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-6 w-1 rounded-full bg-primary" aria-hidden />
        <h2 id="homework-heading" className="font-display text-lg font-bold text-foreground">
          Homework
        </h2>
      </div>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-soft bg-surface-subtle/50 px-5 py-8 text-center">
          <span aria-hidden className="text-3xl">
            📚
          </span>
          <p className="mt-2 font-semibold text-foreground">No homework right now</p>
          <p className="mt-1 text-sm text-muted">When a teacher sets homework, it shows up here with the worksheet and due date.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((h) => {
            const due = dueLabel(h.dueAt, now);
            return (
              <li key={h.id} className="min-w-0 rounded-2xl border border-border-soft bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 font-display text-base font-extrabold text-foreground">{h.title}</h3>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold",
                      due.tone === "late" && "bg-red-50 text-red-700",
                      due.tone === "soon" && "bg-amber-50 text-amber-800",
                      due.tone === "later" && "bg-surface-subtle text-muted",
                    )}
                  >
                    <CalendarOutlined aria-hidden /> {due.text}
                  </span>
                </div>
                {h.description ? <p className="mt-1.5 whitespace-pre-line text-sm text-muted">{h.description}</p> : null}
                {h.attachmentUrl ? (
                  <a
                    href={h.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center gap-2.5 rounded-xl border border-sky-200/70 bg-sky-50 px-3 py-2.5 text-sm font-semibold text-sky-950 transition hover:border-sky-300 hover:bg-sky-100"
                  >
                    <FileTextOutlined className="text-sky-600" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">Open worksheet</span>
                    <span className="sr-only">(opens in a new tab)</span>
                    <RightOutlined className="text-xs text-sky-700/60" aria-hidden />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

"use client";

import { ArrowRightOutlined, ClockCircleOutlined, QuestionCircleOutlined, TrophyOutlined } from "@ant-design/icons";
import type { ApiTestListItem } from "@/lib/api/testsTypes";
import { cn } from "@/lib/cn";

function formatStart(iso: string | null) {
  if (!iso) return "Open now";
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type Props = {
  test: ApiTestListItem;
  onStart: (test: ApiTestListItem) => void;
  disabledStart?: boolean;
};

export function TestCard({ test, onStart, disabledStart }: Props) {
  const startLabel = formatStart(test.startAt);

  return (
    <div
      className={cn(
        "group flex flex-col justify-between rounded-2xl border border-border-soft/80 bg-card p-6 shadow-sm transition",
        "hover:shadow-md hover:border-primary/25",
        "dark:border-border-soft dark:bg-card/90",
      )}
    >
      <div>
        <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">{test.title}</h3>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-foreground/80">
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-3 py-1">
            <QuestionCircleOutlined className="text-primary" />
            {test.questionCount} questions
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-3 py-1">
            <TrophyOutlined className="text-primary" />
            {test.totalMarks} marks
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-3 py-1">
            <ClockCircleOutlined className="text-primary" />
            {test.durationMins} mins
          </li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          <span className={cn("font-semibold", test.startAt ? "text-foreground/80" : "text-emerald-600 dark:text-emerald-400")}>
            {test.startAt ? `Starts ${startLabel}` : startLabel}
          </span>
          {test.attemptsCount > 0 ? (
            <>
              <span aria-hidden className="px-2">
                ·
              </span>
              {test.attemptsCount.toLocaleString("en-IN")} {test.attemptsCount === 1 ? "attempt" : "attempts"}
            </>
          ) : null}
        </p>
      </div>
      <div className="mt-6">
        <button
          type="button"
          disabled={Boolean(disabledStart)}
          onClick={() => onStart(test)}
          className={cn(
            "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-base font-bold text-primary-foreground shadow",
            "transition hover:opacity-90 disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          Start test
          <ArrowRightOutlined className="transition group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

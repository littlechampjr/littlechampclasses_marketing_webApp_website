"use client";

import { Skeleton } from "antd";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LearnerGate } from "@/components/common/LearnerGate";
import { RecordingCard } from "@/components/dashboard/RecordingCard";
import { fetchRecordings, type ClassRecording } from "@/lib/api/learn";
import { ApiError } from "@/lib/api/types";
import { cn } from "@/lib/cn";

export function ClassVideosClient() {
  return (
    <LearnerGate returnTo="/class-videos" title="Class videos">
      {({ token }) => <Library token={token} />}
    </LearnerGate>
  );
}

type Loaded = { key: string; items: ClassRecording[]; subjects: string[]; page: number; hasMore: boolean };

function Library({ token }: { token: string }) {
  const batchId = useSearchParams().get("batchId");
  const [subject, setSubject] = useState<string | null>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const key = `${batchId ?? ""}|${subject ?? ""}`;

  useEffect(() => {
    let cancelled = false;
    fetchRecordings(token, { batchId, subject }).then(
      (r) => {
        if (cancelled) return;
        setError(null);
        setData((now) => ({
          key,
          items: r.classes,
          // The subject list comes from the unfiltered view, so keep it while filtering.
          subjects: subject && now?.subjects.length ? now.subjects : r.subjects,
          page: 1,
          hasMore: r.hasMore,
        }));
      },
      (e: unknown) => !cancelled && setError(e instanceof ApiError ? e.message : "Could not load class videos"),
    );
    return () => {
      cancelled = true;
    };
  }, [token, batchId, subject, key]);

  const loadMore = async () => {
    if (!data || loadingMore) return;
    setLoadingMore(true);
    try {
      const r = await fetchRecordings(token, { batchId, subject, page: data.page + 1 });
      setData((now) =>
        now && now.key === key
          ? { ...now, items: [...now.items, ...r.classes.filter((c) => !now.items.some((x) => x.id === c.id))], page: now.page + 1, hasMore: r.hasMore }
          : now,
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load more videos");
    } finally {
      setLoadingMore(false);
    }
  };

  const current = data?.key === key ? data : null;
  const subjects = data?.subjects ?? [];

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <Link href="/dashboard" className="text-sm font-semibold text-primary hover:underline">
        ← Dashboard
      </Link>
      <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">Class videos</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Every live class your child had, with the recording and the teacher&apos;s notes. Great for revision before a test.
      </p>

      {subjects.length > 1 ? (
        <div role="group" aria-label="Filter by subject" className="mt-6 flex flex-wrap gap-2">
          {[null, ...subjects].map((s) => {
            const on = subject === s;
            return (
              <button
                key={s ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setSubject(s)}
                className={cn(
                  "min-h-10 rounded-full border-2 px-4 text-sm font-bold transition",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-soft bg-card text-foreground/80 hover:border-primary/40 hover:text-primary",
                )}
              >
                {s ?? "All subjects"}
              </button>
            );
          })}
        </div>
      ) : null}

      {error && !current ? (
        <p role="alert" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {!current && !error
          ? Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} active paragraph={{ rows: 3 }} className="rounded-2xl border border-border-soft bg-card p-4" />
            ))
          : null}
        {current?.items.map((item) => <RecordingCard key={item.id} item={item} />)}
      </div>

      {current && current.items.length === 0 ? (
        <div className="mt-2 rounded-2xl border border-dashed border-border-soft bg-surface-subtle/60 px-6 py-14 text-center">
          <p className="text-4xl" aria-hidden>
            🎬
          </p>
          <p className="mt-3 font-display text-lg font-bold text-foreground">No class videos yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            After each live class, the teacher adds the recording and notes. They will show up here.
          </p>
        </div>
      ) : null}

      {current?.hasMore ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-primary px-6 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
          >
            {loadingMore ? "Loading…" : "Show more classes"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

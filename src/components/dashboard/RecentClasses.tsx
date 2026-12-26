"use client";

import { RightOutlined } from "@ant-design/icons";
import { Skeleton } from "antd";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchRecordings, type ClassRecording } from "@/lib/api/learn";
import { RecordingCard } from "./RecordingCard";

const SHOW = 3;

/** The newest recordings and notes of the selected batch, with a link to the full library. */
export function RecentClasses({ token, batchId }: { token: string; batchId: string }) {
  const [state, setState] = useState<{ batchId: string; items: ClassRecording[]; more: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchRecordings(token, { batchId }).then(
      (r) => !cancelled && setState({ batchId, items: r.classes.slice(0, SHOW), more: r.classes.length > SHOW || r.hasMore }),
      () => !cancelled && setState({ batchId, items: [], more: false }),
    );
    return () => {
      cancelled = true;
    };
  }, [token, batchId]);

  const items = state?.batchId === batchId ? state.items : null;
  // Nothing to catch up on yet: keep the dashboard short.
  if (items && items.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="recent-classes-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="recent-classes-heading" className="font-display text-xl font-bold text-foreground">
            Watch again
          </h2>
          <p className="mt-1 text-sm text-muted">Missed a class or want to revise? Recordings and notes from your teacher.</p>
        </div>
        <Link
          href={`/class-videos?batchId=${encodeURIComponent(batchId)}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          All class videos <RightOutlined className="text-xs" aria-hidden />
        </Link>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items === null ? (
          <>
            <Skeleton active paragraph={{ rows: 2 }} className="rounded-2xl border border-border-soft bg-card p-4" />
            <Skeleton active paragraph={{ rows: 2 }} className="rounded-2xl border border-border-soft bg-card p-4" />
          </>
        ) : (
          items.map((item) => <RecordingCard key={item.id} item={item} />)
        )}
      </div>
    </section>
  );
}

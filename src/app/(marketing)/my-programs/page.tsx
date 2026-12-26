"use client";

import Link from "next/link";
import { LearnerGate } from "@/components/common/LearnerGate";
import { useAuth } from "@/providers/AuthProvider";
import { useLearnerDashboard } from "@/hooks/useLearnerDashboard";
import { Skeleton } from "antd";
import { RightOutlined } from "@ant-design/icons";

export default function MyProgramsPage() {
  const { token, user, loading: authLoading } = useAuth();
  const { data, loading, error, refetch } = useLearnerDashboard(token);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (!user || !token) {
    return (
      <LearnerGate returnTo="/my-programs" title="My programs">
        {() => null}
      </LearnerGate>
    );
  }

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (error || !data?.hasPurchases || data.enrollments.length === 0) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <h1 className="font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">My programs</h1>
        <div className="mt-8 rounded-3xl border border-dashed border-border-soft bg-surface-subtle/50 px-6 py-12 text-center">
          <span aria-hidden className="text-4xl">
            {error ? "⚠️" : "📚"}
          </span>
          <p className="mt-3 font-display text-lg font-extrabold text-foreground">
            {error ? "We couldn't load your programs" : "No programs yet"}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
            {error
              ? "Please check your connection and try again."
              : "Once you enrol in a program, its chapters, recordings and homework will appear here."}
          </p>
          {error ? (
            <button
              type="button"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full border border-border-soft bg-card px-8 text-sm font-bold text-foreground transition hover:border-primary/40"
              onClick={() => void refetch()}
            >
              Try again
            </button>
          ) : (
            <Link
              href="/#programs"
              className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              Explore programs
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <h1 className="font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">My programs</h1>
      <p className="mt-2 text-base text-muted">Open a program to study chapters, review materials and do homework.</p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {data.enrollments.map((e) => (
          <li key={e.enrollmentId}>
            <Link
              href={`/my-programs/${e.enrollmentId}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-border-soft bg-card p-4 shadow-sm transition hover:border-primary/30 hover:shadow-md"
            >
              <div className="min-w-0">
                <p className="font-display font-bold text-foreground group-hover:text-primary">
                  {e.courseTitle}
                </p>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Batch {e.batchCode} · {e.dateRangeLabel}
                </p>
              </div>
              <RightOutlined className="shrink-0 text-muted group-hover:text-primary" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

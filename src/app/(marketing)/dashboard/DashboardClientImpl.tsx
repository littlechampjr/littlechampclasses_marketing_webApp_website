"use client";

import { Skeleton } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PremiumLearnerDashboard } from "@/components/dashboard/PremiumLearnerDashboard";
import { MarketingHomeSections } from "@/components/home/MarketingHomeSections";
import { useLearnerDashboard } from "@/hooks/useLearnerDashboard";
import { useAuth } from "@/providers/AuthProvider";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

const QUICK_LINKS = [
  { href: "/class-videos", icon: "🎬", label: "Class videos", hint: "Recordings & notes" },
  { href: "/report-card", icon: "📊", label: "Report card", hint: "This week's progress" },
  { href: "/fun-zone", icon: "🚀", label: "Fun Zone", hint: "Videos & daily challenge" },
  { href: "/tests", icon: "📝", label: "Practice tests", hint: "Quick revision" },
] as const;

function LearnerWelcome({
  user,
  enrolled,
  onBookDemo,
}: {
  user: { childName?: string; phoneNational10: string };
  enrolled: boolean;
  onBookDemo: () => void;
}) {
  const name = user.childName?.trim() || "Champ";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <section className="px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-slate-950 px-6 py-7 text-white sm:px-9 sm:py-9">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-500/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-orange-300">{greeting} 👋</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Hi {name}, ready to learn?</h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
              {enrolled
                ? "Your live classes, recordings and weekly progress are all here."
                : "Start with a live demo class, explore the Fun Zone and try a practice test."}
            </p>
          </div>
          <button
            type="button"
            onClick={onBookDemo}
            className="inline-flex h-11 shrink-0 items-center justify-center self-start rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(249,115,22,0.9)] transition hover:bg-orange-600 lg:self-auto"
          >
            {enrolled ? "Book another demo" : "Book a demo class"}
          </button>
        </div>
        <ul className="relative mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {QUICK_LINKS.map((q) => (
            <li key={q.href}>
              <Link
                href={q.href}
                className="group flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3.5 text-white ring-1 ring-white/10 transition hover:bg-white/[0.12] hover:text-white"
              >
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                  {q.icon}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-white">{q.label}</span>
                  <span className="block truncate text-xs text-slate-400">{q.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DashboardClient() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const { openPicker } = useBookDemoFlow();
  const [requestBatchId, setRequestBatchId] = useState<string | undefined>(undefined);
  const { data: learnerDash, loading: learnerLoading, error: learnerError, refetch: refetchLearner } =
    useLearnerDashboard(token, requestBatchId);

  const onBookDemo = useCallback(() => {
    openPicker();
  }, [openPicker]);

  useEffect(() => {
    if (authLoading) return;
    if (user && !user.profileComplete) {
      router.replace("/onboarding");
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-muted sm:px-6">
        Loading your profile…
      </div>
    );
  }

  if (user && !user.profileComplete) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-muted sm:px-6">
        Redirecting to complete your profile…
      </div>
    );
  }

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-3 text-muted">Sign in to see your programs and schedule.</p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-primary px-6 font-bold text-primary hover:bg-primary hover:text-primary-foreground"
        >
          Login / Register
        </Link>
      </div>
    );
  }

  if (learnerLoading && !learnerDash) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <Skeleton active paragraph={{ rows: 2 }} className="mb-8" />
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (learnerError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <h1 className="font-display text-xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-3 text-muted">{learnerError}</p>
        <button
          type="button"
          className="mt-6 text-sm font-bold text-primary"
          onClick={() => void refetchLearner()}
        >
          Retry
        </button>
      </div>
    );
  }

  const hasPurchases = learnerDash?.hasPurchases ?? false;

  if (!hasPurchases) {
    return (
      <div>
        <LearnerWelcome user={user} enrolled={false} onBookDemo={onBookDemo} />
        <MarketingHomeSections />
      </div>
    );
  }

  if (!learnerDash) {
    return null;
  }

  return (
    <div>
      <LearnerWelcome user={user} enrolled onBookDemo={onBookDemo} />
      <PremiumLearnerDashboard
        token={token}
        data={learnerDash}
        loading={learnerLoading}
        requestBatchId={requestBatchId}
        onBatchChange={(id) => setRequestBatchId(id)}
        onRefetch={refetchLearner}
      />
    </div>
  );
}

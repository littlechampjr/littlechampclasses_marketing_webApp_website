"use client";

import { Skeleton } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PremiumLearnerDashboard } from "@/components/dashboard/PremiumLearnerDashboard";
import { CoursePurchaseBannerSection } from "@/components/course-purchase/CoursePurchaseBannerSection";
import { LearnerFunStrip, LearnerHero, SectionTitle, useFunZone } from "@/components/dashboard/LearnerHome";
import { FacultyCarousel } from "@/components/home/FacultyCarousel";
import { FAQ } from "@/components/home/FAQ";
import { FeaturedPrograms } from "@/components/home/FeaturedPrograms";
import { HowItWorks } from "@/components/home/HowItWorks";
import { LiveClassShowcase } from "@/components/home/LiveClassShowcase";
import { useLearnerDashboard } from "@/hooks/useLearnerDashboard";
import { useLiveStatuses } from "@/hooks/useLiveStatuses";
import { useNow } from "@/hooks/useNow";
import { LearnerGate } from "@/components/common/LearnerGate";
import { useAuth } from "@/providers/AuthProvider";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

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
      <div className="mx-auto max-w-[1180px] px-4 py-20 text-center text-muted sm:px-6 lg:px-8">
        Loading your profile…
      </div>
    );
  }

  if (user && !user.profileComplete) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-20 text-center text-muted sm:px-6 lg:px-8">
        Redirecting to complete your profile…
      </div>
    );
  }

  if (!user || !token) {
    return (
      <LearnerGate returnTo="/dashboard" title="My classes">
        {() => null}
      </LearnerGate>
    );
  }

  if (learnerLoading && !learnerDash) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton active paragraph={{ rows: 2 }} className="mb-8" />
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }

  if (learnerError) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-dashed border-border-soft bg-surface-subtle/50 px-6 py-12 text-center">
          <span aria-hidden className="text-4xl">
            ⚠️
          </span>
          <h1 className="mt-3 font-display text-xl font-extrabold text-foreground">We couldn&apos;t load your classes</h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">{learnerError}</p>
          <button
            type="button"
            className="mt-6 inline-flex h-12 items-center justify-center rounded-full border border-border-soft bg-card px-8 text-sm font-bold text-foreground transition hover:border-primary/40"
            onClick={() => void refetchLearner()}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <SignedInHome
      token={token}
      childName={user.childName}
      learnerDash={learnerDash}
      learnerLoading={learnerLoading}
      requestBatchId={requestBatchId}
      setRequestBatchId={setRequestBatchId}
      refetchLearner={refetchLearner}
      onBookDemo={onBookDemo}
    />
  );
}

function SignedInHome({
  token,
  childName,
  learnerDash,
  learnerLoading,
  requestBatchId,
  setRequestBatchId,
  refetchLearner,
  onBookDemo,
}: {
  token: string;
  childName?: string;
  learnerDash: ReturnType<typeof useLearnerDashboard>["data"];
  learnerLoading: boolean;
  requestBatchId: string | undefined;
  setRequestBatchId: (id: string) => void;
  refetchLearner: () => void;
  onBookDemo: () => void;
}) {
  const fun = useFunZone(token);
  const hasPurchases = learnerDash?.hasPurchases ?? false;
  const now = useNow(30_000);
  const todayIds = useMemo(() => learnerDash?.todaySessions.map((s) => s.id) ?? [], [learnerDash]);
  const statuses = useLiveStatuses(token, todayIds);
  const nextSession = useMemo(() => {
    if (!learnerDash) return null;
    // A class the teacher has started comes first; one the teacher has ended no longer counts as "next".
    const live = learnerDash.todaySessions.find((s) => statuses[s.id]?.phase === "live");
    if (live) return live;
    const notOver = (s: { id: string; startsAt: string; durationMinutes: number }) =>
      statuses[s.id]?.phase !== "ended" && new Date(s.startsAt).getTime() + s.durationMinutes * 60_000 > now;
    return (
      learnerDash.todaySessions.find(notOver) ?? learnerDash.upcomingSessions.find(notOver) ?? null
    );
  }, [learnerDash, now, statuses]);

  return (
    <div className="pb-6">
      <LearnerHero
        token={token}
        childName={childName}
        enrolled={hasPurchases}
        nextSession={nextSession}
        streak={fun.data?.streak ?? null}
        onBookDemo={onBookDemo}
      />

      {hasPurchases && learnerDash ? (
        <PremiumLearnerDashboard
          token={token}
          data={learnerDash}
          loading={learnerLoading}
          requestBatchId={requestBatchId}
          onBatchChange={(id) => setRequestBatchId(id)}
          onRefetch={refetchLearner}
        />
      ) : null}

      {fun.failed ? null : (
        <section className="mx-auto max-w-[1180px] px-4 pt-10 sm:px-6 lg:px-8 sm:pt-12">
          <SectionTitle
            title="Play & learn today"
            text="A few minutes a day keeps the streak alive."
            action={
              <Link href="/fun-zone" className="text-sm font-bold text-orange-600 hover:text-orange-700">
                Open Fun Zone →
              </Link>
            }
          />
          <div className="mt-5">
            <LearnerFunStrip data={fun.data} />
          </div>
        </section>
      )}

      {hasPurchases ? (
        <div className="mx-auto mt-12 w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
          <CoursePurchaseBannerSection bleed={false} ownedCourseIds={learnerDash?.enrollments.map((e) => e.courseId) ?? []} />
        </div>
      ) : (
        <>
          <FeaturedPrograms />
          <LiveClassShowcase />
          <HowItWorks />
          <FacultyCarousel />
          <FAQ />
        </>
      )}
    </div>
  );
}

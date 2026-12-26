"use client";

import { Skeleton } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { ApiUser } from "@/lib/api/types";
import { useAuth } from "@/providers/AuthProvider";

/** Renders `children` for a signed-in learner with a finished profile; otherwise asks to sign in. */
export function LearnerGate({
  returnTo,
  title,
  children,
}: {
  returnTo: string;
  title: string;
  children: (session: { token: string; user: ApiUser }) => ReactNode;
}) {
  const { token, user, loading } = useAuth();
  const router = useRouter();
  const needsProfile = Boolean(user && !user.profileComplete);

  useEffect(() => {
    if (needsProfile) router.replace("/onboarding");
  }, [needsProfile, router]);

  if (loading || needsProfile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }
  if (!token || !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground">{title}</h1>
        <p className="mt-3 text-muted">Sign in with your mobile number to see this.</p>
        <Link
          href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-6 font-bold text-primary-foreground shadow-md shadow-primary/20"
        >
          Login / Register
        </Link>
      </div>
    );
  }
  return <>{children({ token, user })}</>;
}

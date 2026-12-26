"use client";

import { Skeleton } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { ApiUser } from "@/lib/api/types";
import { useAuth } from "@/providers/AuthProvider";

const GATE_PERKS = [
  ["🎥", "Live classes"],
  ["🚀", "Fun Zone videos"],
  ["🧩", "Daily challenge"],
  ["📊", "Weekly report card"],
  ["🎬", "Class recordings"],
] as const;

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
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }
  if (!token || !user) {
    return (
      <div className="px-4 py-10 sm:px-6 sm:py-16">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[32px] bg-slate-950 px-6 py-12 text-center text-white sm:px-12">
          <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-orange-500/25 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Members only</p>
            <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.5rem]">{title}</h1>
            <p className="mx-auto mt-3 max-w-md text-slate-300">
              Log in with your mobile number to open {title}. New here? Creating an account is free and takes a minute.
            </p>
            <ul className="mx-auto mt-7 flex max-w-lg flex-wrap justify-center gap-2">
              {GATE_PERKS.map(([icon, label]) => (
                <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/10">
                  <span aria-hidden>{icon}</span>
                  {label}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
                className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-8 text-sm font-bold text-white shadow-[0_14px_34px_-12px_rgba(249,115,22,0.9)] transition hover:bg-orange-600 hover:text-white"
              >
                Login / Register
              </Link>
              <Link
                href="/#programs"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white/10 px-8 text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15 hover:text-white"
              >
                Explore programs
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return <>{children({ token, user })}</>;
}

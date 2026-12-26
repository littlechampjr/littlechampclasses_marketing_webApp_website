import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { programNav } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. Explore Little Champ Junior live classes for Class 1–8 or get in touch with our team.",
  robots: { index: false },
};

const popular = [
  ...programNav.map((p) => ({ label: p.label, href: p.href })),
  { label: "Fun Zone", href: "/fun-zone" },
  { label: "Practice tests", href: "/tests" },
];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:py-28">
        <p className="font-display text-7xl font-extrabold tracking-tight text-orange-500">404</p>
        <h1 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-slate-950 sm:text-[2.5rem]">
          We couldn&apos;t find this page
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-slate-600">
          The link may be old or mistyped. Try one of these instead, or reach out and we&apos;ll help.
        </p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-8 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgba(249,115,22,0.9)] transition hover:bg-orange-600"
          >
            Go to home
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-8 text-base font-bold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Contact us
          </Link>
        </div>
        <ul className="mt-10 flex max-w-xl flex-wrap justify-center gap-2">
          {popular.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}

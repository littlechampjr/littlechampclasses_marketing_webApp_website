import type { ReactNode } from "react";
import Link from "next/link";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { legal, site } from "@/lib/site-config";

export type LegalSection = { id: string; title: string; body: ReactNode };

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
};

const legalLinks = [
  { label: "Terms of use", href: "/policies/terms" },
  { label: "Privacy policy", href: "/policies/privacy" },
  { label: "Refund & cancellation", href: "/policies/refund" },
  { label: "Contact us", href: "/contact" },
];

/** Shared layout for Terms, Privacy and Refund: navy hero, sticky contents list, numbered sections, help box. */
export function LegalPage({ eyebrow, title, intro, sections }: LegalPageProps) {
  return (
    <>
      <section className="relative overflow-hidden bg-slate-950 px-4 py-14 text-white sm:px-6 sm:py-16 lg:px-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-[1180px]">
          <nav className="text-sm text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="text-slate-400 hover:text-white">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-200">{title}</span>
          </nav>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-orange-400">{eyebrow}</p>
          <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.15] sm:text-[2.5rem]">{title}</h1>
          <div className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">{intro}</div>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/15">
            Last updated: {legal.lastUpdated}
          </p>
        </div>
      </section>

      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">On this page</p>
              <ol className="mt-3 space-y-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-2 text-slate-600 hover:text-orange-600">
                      <span className="w-5 shrink-0 tabular-nums text-slate-400">{i + 1}.</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-4 hidden rounded-2xl border border-slate-200 bg-white p-5 lg:block">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Policies</p>
              <ul className="mt-3 space-y-2 text-sm">
                {legalLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-slate-600 hover:text-orange-600">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <article className="min-w-0">
            <div className="space-y-10">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="scroll-mt-24">
                  <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                    <span className="mr-2 text-orange-500">{i + 1}.</span>
                    {s.title}
                  </h2>
                  <div className="legal-prose mt-3 space-y-3 text-[15px] leading-relaxed text-slate-600 sm:text-base">{s.body}</div>
                </section>
              ))}
            </div>
            <LegalHelpBox />
          </article>
        </div>
      </div>
    </>
  );
}

export function LegalHelpBox() {
  return (
    <div className="mt-12 rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
      <h2 className="font-display text-xl font-bold sm:text-2xl">Questions about this policy?</h2>
      <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
        Our support team is here {legal.supportHours}. We reply to emails within {legal.replyWithin}.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <a
          href={`tel:+91${site.counsellorPhoneNational10}`}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 text-sm font-bold text-white hover:bg-orange-600 hover:text-white"
        >
          📞 {formatIndianMobileDisplay(site.counsellorPhoneNational10)}
        </a>
        <a
          href={`mailto:${site.contactEmail}`}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/15 hover:text-white"
        >
          ✉️ {site.contactEmail}
        </a>
      </div>
    </div>
  );
}

/** Small helpers so policy copy stays readable. */
export function Ul({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5 marker:text-orange-400">{children}</ul>;
}

export function Mail() {
  return (
    <a className="font-semibold text-orange-600 hover:underline" href={`mailto:${site.contactEmail}`}>
      {site.contactEmail}
    </a>
  );
}

export function Phone() {
  return (
    <a className="font-semibold text-orange-600 hover:underline" href={`tel:+91${site.counsellorPhoneNational10}`}>
      {formatIndianMobileDisplay(site.counsellorPhoneNational10)}
    </a>
  );
}

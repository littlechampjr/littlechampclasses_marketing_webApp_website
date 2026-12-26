import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { DeleteAccountPanel } from "@/components/account/DeleteAccountPanel";
import { Section } from "@/components/layout/Section";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Delete your account",
  description: `How to delete a ${site.name} account and its data: in the app, on the website, or by contacting support.`,
};

const DELETED = [
  ["Profile", "Mobile number, child's name, class and learning goal"],
  ["Program access", "Enrolments in batches, so paid programs on this account stop working"],
  ["Class activity", "Live-class attendance, chat messages, raised hands, quiz answers and class ratings"],
  ["Doubts", "Questions asked to teachers and their answers"],
  ["Tests", "Practice test and daily challenge attempts, scores and feedback"],
  ["Other", "Feedback you sent, sign-in codes and unpaid demo bookings"],
] as const;

export default function DeleteAccountPage() {
  const phone = formatIndianMobileDisplay(site.counsellorPhoneNational10);
  return (
    <Section className="py-10 lg:py-14">
      <Link href="/" className="text-sm font-medium text-primary hover:underline">
        ← Home
      </Link>
      <h1 className="mt-6 font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">Delete your {site.name} account</h1>
      <p className="mt-3 max-w-2xl text-muted">
        You can delete your account and your child&apos;s data at any time, in any of the three ways below. Deleting is permanent: a deleted
        account cannot be brought back.
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <Way step={1} title="In the app">
          <p>
            Open the {site.name} app, go to <strong>Profile</strong> and tap <strong>Delete account</strong>. Confirm, and the account is deleted
            straight away.
          </p>
        </Way>
        <Way step={2} title="On this website">
          <p className="mb-4">Sign in, then use the button below. You will be asked to confirm.</p>
          <DeleteAccountPanel />
        </Way>
        <Way step={3} title="Contact support">
          <p>
            Call <a className="font-semibold text-primary hover:underline" href={`tel:+91${site.counsellorPhoneNational10}`}>{phone}</a> or email{" "}
            <a className="break-words font-semibold text-primary hover:underline" href={`mailto:${site.contactEmail}?subject=${encodeURIComponent("Delete my account")}`}>
              {site.contactEmail}
            </a>{" "}
            from or with the registered mobile number. We check that the request comes from the account holder, delete the account and let you
            know when it is done.
          </p>
        </Way>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="deleted-heading" className="rounded-3xl border border-border-soft bg-card p-6 sm:p-8">
          <h2 id="deleted-heading" className="font-display text-xl font-extrabold text-foreground">
            What is deleted
          </h2>
          <ul className="mt-5 space-y-3">
            {DELETED.map(([what, detail]) => (
              <li key={what} className="flex gap-3 text-sm">
                <span aria-hidden className="mt-0.5 text-rose-500">
                  ✕
                </span>
                <span>
                  <strong className="text-foreground">{what}:</strong> <span className="text-muted">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="kept-heading" className="rounded-3xl border border-border-soft bg-card p-6 sm:p-8">
          <h2 id="kept-heading" className="font-display text-xl font-extrabold text-foreground">
            What is kept, and why
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-3">
              <span aria-hidden className="mt-0.5 text-emerald-600">
                ✓
              </span>
              <span>
                <strong className="text-foreground">Payment records:</strong>{" "}
                <span className="text-muted">
                  program purchases and paid demo bookings, with the mobile number they were made from. Indian tax and accounting law requires
                  us to keep them, and they are used for nothing else.
                </span>
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-0.5 text-emerald-600">
                ✓
              </span>
              <span>
                <strong className="text-foreground">Parent–teacher meeting requests:</strong>{" "}
                <span className="text-muted">kept for the teacher&apos;s records, but no longer linked to the deleted account.</span>
              </span>
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted">
            Want only part of your data removed, or have a question? Write to{" "}
            <a className="font-semibold text-primary hover:underline" href={`mailto:${site.contactEmail}`}>
              {site.contactEmail}
            </a>
            . Read more in our{" "}
            <Link href="/policies/privacy" className="font-semibold text-primary hover:underline">
              privacy policy
            </Link>
            .
          </p>
        </section>
      </div>
    </Section>
  );
}

function Way({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col rounded-3xl border border-border-soft bg-card p-6 shadow-sm dark:shadow-none">
      <div className="mb-3 flex items-center gap-3">
        <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-display font-extrabold text-primary-foreground">
          {step}
        </span>
        <h2 className="font-display text-lg font-extrabold text-foreground">{title}</h2>
      </div>
      <div className="flex-1 text-sm leading-relaxed text-foreground/85">{children}</div>
    </section>
  );
}

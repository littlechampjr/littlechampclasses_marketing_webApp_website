import type { Metadata } from "next";
import Link from "next/link";
import { ContactBookDemoButton } from "@/components/legal/ContactBookDemoButton";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { legal, site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Call or email ${site.name} about classes, demo bookings, payments, refunds or your child's account.`,
};

const topics: { icon: string; title: string; text: string; href?: string; link?: string }[] = [
  { icon: "🎒", title: "Classes & timetable", text: "Joining a class, batch timings, recordings and notes." },
  { icon: "💳", title: "Payments & refunds", text: "Receipts, failed payments and refunds.", href: "/policies/refund", link: "Refund policy" },
  { icon: "👤", title: "Account & sign-in", text: "OTP problems, changing details or deleting an account.", href: "/delete-account", link: "Delete account" },
  { icon: "💬", title: "Feedback", text: "Tell us what your child loved, or what we can do better.", href: "/feedback", link: "Share feedback" },
];

export default function ContactPage() {
  const phone = formatIndianMobileDisplay(site.counsellorPhoneNational10);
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
            <span className="text-slate-200">Contact us</span>
          </nav>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-orange-400">We&apos;re here to help</p>
          <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.15] sm:text-[2.5rem]">Contact {site.name}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Questions about a class, a demo booking, a payment or your child&apos;s account? Talk to a real person on our support team.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <a
              href={`tel:+91${site.counsellorPhoneNational10}`}
              className="group rounded-3xl bg-white/[0.06] p-6 text-white hover:text-white ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-2xl" aria-hidden>
                📞
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-400">Call us</p>
              <p className="mt-1 font-display text-2xl font-bold">{phone}</p>
              <p className="mt-2 text-sm text-slate-400">{legal.supportHours}</p>
              <p className="mt-1 text-xs text-slate-500">If the line is busy, please try again in 15 minutes.</p>
            </a>
            <a
              href={`mailto:${site.contactEmail}`}
              className="group rounded-3xl bg-white/[0.06] p-6 text-white hover:text-white ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500 text-2xl" aria-hidden>
                ✉️
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-400">Email us</p>
              <p className="mt-1 break-words font-display text-2xl font-bold">{site.contactEmail}</p>
              <p className="mt-2 text-sm text-slate-400">We reply within {legal.replyWithin}.</p>
              <p className="mt-1 text-xs text-slate-500">Please mention your registered mobile number.</p>
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1180px]">
          <h2 className="font-display text-[1.75rem] font-bold text-slate-900 sm:text-[2rem]">How can we help?</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topics.map((t) => (
              <div key={t.title} className="rounded-3xl border border-slate-200 bg-white p-5">
                <span className="text-2xl" aria-hidden>
                  {t.icon}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">{t.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{t.text}</p>
                {t.href ? (
                  <Link href={t.href} className="mt-3 inline-block text-sm font-bold text-orange-600 hover:underline">
                    {t.link} →
                  </Link>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-3xl bg-orange-50 p-6 ring-1 ring-orange-100 sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">New to {site.name}?</h2>
              <p className="mt-2 text-slate-600">
                Book a live demo class and see how your child learns with us. Our counsellor will call you to help pick the right program.
              </p>
              <ContactBookDemoButton />
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900">Grievance Officer</h2>
              <p className="mt-2 text-sm text-slate-600">
                Not happy with an answer? Write to the Grievance Officer, {site.name}, at{" "}
                <a className="font-semibold text-orange-600 hover:underline" href={`mailto:${site.contactEmail}`}>
                  {site.contactEmail}
                </a>
                . We acknowledge within 24 hours and resolve within 15 days.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                <strong>Safety tip:</strong> our team will never ask for an OTP, card PIN or UPI PIN.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

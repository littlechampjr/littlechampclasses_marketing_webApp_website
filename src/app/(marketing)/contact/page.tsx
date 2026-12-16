import type { Metadata } from "next";
import { Section } from "@/components/layout/Section";
import { ButtonLink } from "@/components/ui/Button";
import { site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Call or email ${site.name} about classes, demo bookings, payments or your child's account.`,
};

export default function ContactPage() {
  return (
    <Section>
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Contact us</h1>
      <p className="mt-3 max-w-xl text-muted">Questions about classes, a demo booking, a payment or your child&apos;s account? Call or write to us.</p>
      <div className="mt-10 grid max-w-3xl gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-soft bg-card p-6">
          <h2 className="font-display text-lg font-bold">Call</h2>
          <p className="mb-5 mt-1 text-muted">+91 {site.counsellorPhoneNational10}</p>
          <ButtonLink href={`tel:+91${site.counsellorPhoneNational10}`}>Call now</ButtonLink>
        </div>
        <div className="rounded-2xl border border-border-soft bg-card p-6">
          <h2 className="font-display text-lg font-bold">Email</h2>
          <p className="mb-5 mt-1 break-words text-muted">{site.contactEmail}</p>
          <ButtonLink href={`mailto:${site.contactEmail}`} variant="outline">
            Write to us
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}

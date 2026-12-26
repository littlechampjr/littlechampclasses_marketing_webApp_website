import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/layout/Section";
import { site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy policy",
};

export default function PrivacyPage() {
  return (
    <Section className="py-12">
      <Link href="/" className="text-sm font-medium text-primary hover:underline">
        ← Home
      </Link>
      <h1 className="mt-6 font-display text-3xl font-bold text-foreground">Privacy policy</h1>
      <p className="mt-4 text-sm text-muted">
        Placeholder page for {site.name}. Replace with your privacy policy before collecting data.
      </p>
      <div className="mt-8 max-w-2xl space-y-4 text-sm leading-relaxed text-muted">
        <p>
          We respect families’ data. For privacy requests, email{" "}
          <a className="text-primary hover:underline" href={`mailto:${site.contactEmail}`}>
            {site.contactEmail}
          </a>
          .
        </p>
        <h2 className="pt-4 font-display text-lg font-bold text-foreground">Deleting your account</h2>
        <p>
          You can delete your account and your child&apos;s data at any time: in the app (Profile → Delete account), on this
          website, or by contacting us. See{" "}
          <Link className="text-primary hover:underline" href="/delete-account">
            how to delete your account
          </Link>{" "}
          for what is removed and what we must keep.
        </p>
      </div>
    </Section>
  );
}


import type { Metadata } from "next";
import { Section } from "@/components/layout/Section";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";

export const metadata: Metadata = {
  title: "Share feedback",
  description:
    "Help us shape Little Champ Junior. Share suggestions, request features, and tell us how we can serve your child better.",
};

export default function FeedbackPage() {
  return (
    <Section id="feedback">
      <div className="mx-auto max-w-3xl">
        <header className="text-center">
          <h1 className="font-display text-[2rem] font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-[2.5rem]">
            We&apos;d love to hear your thoughts <span aria-hidden>❤️</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Tell us what is working, what is not, and what you would like us to build next. Every message is read by our team.
          </p>
        </header>
        <div className="mt-10">
          <FeedbackForm />
        </div>
      </div>
    </Section>
  );
}

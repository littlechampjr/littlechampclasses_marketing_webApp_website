import type { Metadata } from "next";
import { ProgramTemplate } from "@/components/programs/ProgramTemplate";

export const metadata: Metadata = {
  title: "Learn English",
  description:
    "Live online English classes for Class 1–8 — phonics, vocabulary, read-alouds and confident speaking in small batches with Little Champ Junior.",
};

export default function EnglishPage() {
  return (
    <ProgramTemplate
      courseSlug="learn-english-demo"
      emoji="📖"
      classFlow={[
        { minutes: "0–5", title: "Sound of the day", text: "A fun phonics sound with actions every child copies." },
        { minutes: "5–25", title: "Story time", text: "A read-aloud with pictures; children predict, act and answer." },
        { minutes: "25–35", title: "Word quiz", text: "Quick on-screen quiz on new words — everyone answers live." },
        { minutes: "35–45", title: "Speak up", text: "Children raise a hand, come on stage and speak a full sentence." },
      ]}
      eyebrow="Programs"
      title="Learn English"
      description="Sounds, stories and speaking confidence for Classes 1–8 — live, playful classes with teachers who correct gently and celebrate every try."
      bullets={[
        "Phonics and vocabulary through games",
        "Read-alouds that build listening stamina",
        "Gentle correction so kids stay brave",
      ]}
    />
  );
}


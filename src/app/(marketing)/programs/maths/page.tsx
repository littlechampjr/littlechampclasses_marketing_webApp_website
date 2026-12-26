import type { Metadata } from "next";
import { ProgramTemplate } from "@/components/programs/ProgramTemplate";

export const metadata: Metadata = {
  title: "Learn Maths",
  description:
    "Live online maths classes for Class 1–8 — mental maths, patterns and problem solving taught visually in small batches with Little Champ Junior.",
};

export default function MathsPage() {
  return (
    <ProgramTemplate
      courseSlug="learn-maths-demo"
      emoji="🔢"
      classFlow={[
        { minutes: "0–5", title: "Brain warm-up", text: "A quick puzzle or pattern to get every child thinking." },
        { minutes: "5–25", title: "See it, then solve it", text: "Visual models first, then children solve with the teacher live." },
        { minutes: "25–35", title: "Speed quiz", text: "Short on-screen questions with a live class leaderboard." },
        { minutes: "35–45", title: "Explain your way", text: "Children come on stage and explain how they solved it." },
      ]}
      eyebrow="Programs"
      title="Learn Maths"
      description="Patterns, numbers, and problem-solving introduced through play—so maths feels like discovery, not pressure."
      bullets={[
        "Concrete to abstract, at the right pace",
        "Visual models kids can touch and draw",
        "Short practice loops that build fluency",
      ]}
    />
  );
}


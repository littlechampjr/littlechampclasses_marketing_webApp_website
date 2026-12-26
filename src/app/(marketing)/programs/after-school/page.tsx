import type { Metadata } from "next";
import { ProgramTemplate } from "@/components/programs/ProgramTemplate";

export const metadata: Metadata = {
  title: "After-School Spark",
  description:
    "After-school live classes for Class 1–8 — stories, mini-challenges and gentle revision in small groups, with weekly progress updates for parents.",
};

export default function AfterSchoolPage() {
  return (
    <ProgramTemplate
      courseSlug="after-school-spark-demo"
      emoji="🌟"
      eyebrow="Programs"
      title="After-School Spark"
      description="Structured yet playful sessions that wind down the school day with curiosity—stories, movement, and mini-challenges led by IIT mentors."
      bullets={[
        "Small groups so every child gets attention",
        "Rhythm that matches young attention spans",
        "Parent snapshots so you see progress weekly",
      ]}
    />
  );
}


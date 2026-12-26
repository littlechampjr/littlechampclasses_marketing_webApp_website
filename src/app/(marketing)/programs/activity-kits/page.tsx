import type { Metadata } from "next";
import { ProgramTemplate } from "@/components/programs/ProgramTemplate";

export const metadata: Metadata = {
  title: "Activity Kits",
  description:
    "Hands-on science and STEM activities for Class 1–8 using simple materials at home, guided step by step in live Little Champ Junior classes.",
};

export default function ActivityKitsPage() {
  return (
    <ProgramTemplate
      emoji="🧪"
      eyebrow="Programs"
      title="Activity Kits"
      description="Hands-on builds and experiments with simple materials you already have at home — guided step by step by the teacher in a live class."
      bullets={[
        "STEM sparks without expensive gear",
        "Step-by-step demos in live class",
        "Extensions for kids who want more",
      ]}
    />
  );
}


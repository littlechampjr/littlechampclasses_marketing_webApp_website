import type { Metadata } from "next";
import { Suspense } from "react";
import { ClassVideosClient } from "@/components/class-videos/ClassVideosClient";

export const metadata: Metadata = {
  title: "Class videos",
  description: "Watch recordings of your child's live classes with the teacher's notes, any time.",
  robots: { index: false, follow: false },
};

export default function ClassVideosPage() {
  return (
    <Suspense fallback={null}>
      <ClassVideosClient />
    </Suspense>
  );
}

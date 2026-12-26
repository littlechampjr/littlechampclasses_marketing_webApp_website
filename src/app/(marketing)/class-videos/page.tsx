import type { Metadata } from "next";
import { Suspense } from "react";
import { ClassVideosClient } from "@/components/class-videos/ClassVideosClient";

export const metadata: Metadata = {
  title: "Class videos",
  robots: { index: false, follow: false },
};

export default function ClassVideosPage() {
  return (
    <Suspense fallback={null}>
      <ClassVideosClient />
    </Suspense>
  );
}

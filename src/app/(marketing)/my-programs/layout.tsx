import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My programs",
  description: "The programs your child is enrolled in, with chapters, recordings and study material.",
  robots: { index: false, follow: false },
};

export default function MyProgramsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

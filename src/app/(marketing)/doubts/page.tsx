import type { Metadata } from "next";
import { SupportClient } from "@/components/support/SupportClient";

export const metadata: Metadata = {
  title: "Doubts & PTM",
  description: "Ask your teacher a doubt, book a parent-teacher meeting and read class notices.",
  robots: { index: false, follow: false },
};

export default function DoubtsPage() {
  return <SupportClient />;
}

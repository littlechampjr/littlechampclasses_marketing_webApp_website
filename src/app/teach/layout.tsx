import type { Metadata } from "next";
import { TeachGate } from "@/components/teach/TeachGate";

export const metadata: Metadata = {
  title: "Teacher studio",
  robots: { index: false, follow: false },
};

export default function TeachLayout({ children }: { children: React.ReactNode }) {
  return <TeachGate>{children}</TeachGate>;
}

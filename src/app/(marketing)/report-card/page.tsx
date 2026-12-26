import type { Metadata } from "next";
import { ReportCardClient } from "@/components/report-card/ReportCardClient";

export const metadata: Metadata = {
  title: "Weekly report card",
  description: "Your child's weekly attendance, quiz accuracy, learning time and class participation in one place.",
  robots: { index: false, follow: false },
};

export default function ReportCardPage() {
  return <ReportCardClient />;
}

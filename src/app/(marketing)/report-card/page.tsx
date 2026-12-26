import type { Metadata } from "next";
import { ReportCardClient } from "@/components/report-card/ReportCardClient";

export const metadata: Metadata = {
  title: "Weekly report card",
  robots: { index: false, follow: false },
};

export default function ReportCardPage() {
  return <ReportCardClient />;
}

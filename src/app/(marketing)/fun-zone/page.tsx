import type { Metadata } from "next";
import { FunZoneClient } from "@/components/fun-zone/FunZoneClient";

export const metadata: Metadata = {
  title: "Fun Zone",
  description: "Quick Bites videos, a Wonder of the Day and a five-question Daily Challenge to keep your child's learning streak going.",
  robots: { index: false, follow: false },
};

export default function FunZonePage() {
  return <FunZoneClient />;
}

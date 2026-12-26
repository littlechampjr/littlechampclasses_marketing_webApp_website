import type { Metadata } from "next";
import { FunZoneClient } from "@/components/fun-zone/FunZoneClient";

export const metadata: Metadata = {
  title: "Fun Zone",
  robots: { index: false, follow: false },
};

export default function FunZonePage() {
  return <FunZoneClient />;
}

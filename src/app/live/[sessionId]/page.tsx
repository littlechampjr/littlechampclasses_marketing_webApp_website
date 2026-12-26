import { LiveClassClient } from "@/components/live/LiveClassClient";

export default async function LiveClassPage({ params }: { params: Promise<{ sessionId: string }> }) {
  return <LiveClassClient sessionId={(await params).sessionId} />;
}

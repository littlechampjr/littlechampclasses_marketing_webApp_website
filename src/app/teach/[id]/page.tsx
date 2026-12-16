import { Studio } from "@/components/teach/Studio";

export default async function StudioPage({ params }: { params: Promise<{ id: string }> }) {
  return <Studio sessionId={(await params).id} />;
}

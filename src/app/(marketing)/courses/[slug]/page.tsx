import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import type { ApiCourse } from "@/lib/api/types";

const CoursePurchasePageClient = dynamic(
  () =>
    import("@/components/course-purchase/CoursePurchasePageClient").then((m) => ({
      default: m.CoursePurchasePageClient,
    })),
  { loading: () => <div className="mx-auto max-w-[1180px] px-4 py-16 text-muted sm:px-6 lg:px-8">Loading course…</div> },
);

async function fetchCourse(slug: string): Promise<ApiCourse> {
  const base =
    process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") ||
    ("http://localhost:4100" as const);
  const res = await fetch(`${base}/api/courses/${encodeURIComponent(slug)}`, {
    next: { revalidate: 120 },
  });
  if (res.status === 404) notFound();
  if (!res.ok) {
    throw new Error("Failed to load course");
  }
  const json = (await res.json()) as { course: ApiCourse };
  return json.course;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const course = await fetchCourse(slug);
    const title = (course.marketingTitle ?? "").trim() || (course.title ?? "").trim() || "Course";
    const description = (course.description ?? "").trim();
    return description ? { title, description: description.slice(0, 160) } : { title };
  } catch {
    return { title: "Course" };
  }
}

/** Premium checkout experience — gated by Mongo `purchaseFlow.enabled`. */
export default async function PurchaseCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await fetchCourse(slug);
  return <CoursePurchasePageClient initialCourse={course} />;
}

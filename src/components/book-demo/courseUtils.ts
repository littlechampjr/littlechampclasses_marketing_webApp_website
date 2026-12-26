import type { ApiCourse } from "@/lib/api/types";

/** Bookable when demo booking is on and at least one batch has not ended yet. */
export function isCourseBookable(c: ApiCourse): boolean {
  const now = Date.now();
  return c.bookDemoEnabled === true && c.batches.some((b) => new Date(b.endsAt).getTime() >= now);
}

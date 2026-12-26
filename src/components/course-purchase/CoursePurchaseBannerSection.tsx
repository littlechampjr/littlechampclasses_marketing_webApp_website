"use client";

import { useEffect, useState } from "react";
import { CourseBanner, mapCoursesToBannerSlides } from "./CourseBanner";
import { fetchCoursesForPurchaseBanner } from "@/lib/api/coursePurchase";
import type { ApiCourse } from "@/lib/api/types";

/**
 * When `bleed`, breaks out of a parent horizontal padding (e.g. dashboard `mx-auto max-w-6xl px-4`)
 * so the dark banner stretches edge-to-edge.
 */
export function CoursePurchaseBannerSection({
  bleed = false,
  ownedCourseIds = [],
}: {
  bleed?: boolean;
  /** Courses the learner already has; they are not advertised again. */
  ownedCourseIds?: string[];
}) {
  const [courses, setCourses] = useState<ApiCourse[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rows = await fetchCoursesForPurchaseBanner();
        if (!cancelled) setCourses(rows);
      } catch {
        if (!cancelled) setCourses([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const offered = (courses ?? []).filter((c) => !ownedCourseIds.includes(c.id));
  if (!offered.length) return null;
  const slides = mapCoursesToBannerSlides(offered);
  if (!slides.length) return null;

  const banner = <CourseBanner key={offered.map((c) => c.id).join("|")} slides={slides} />;
  if (!bleed) return banner;

  return (
    <div className="-mx-4 w-[calc(100%+2rem)] sm:-mx-6 sm:w-[calc(100%+3rem)]">{banner}</div>
  );
}

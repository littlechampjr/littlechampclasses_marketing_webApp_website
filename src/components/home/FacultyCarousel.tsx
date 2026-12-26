"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { getApiBaseUrl } from "@/lib/api/config";
import type { PublicTeacher } from "@/lib/api/teachers";
import { FacultyCarouselClient } from "./FacultyCarouselClient";

/**
 * Module-level cache shared across all mounts in the browser session.
 *
 * Why: this component is rendered inside both a server tree (`/`) and a client
 * tree (the learner dashboard). An async server component cannot live inside a
 * client tree — it would be invoked on every re-render, causing dozens of
 * `/api/teachers` calls when the dashboard refreshes. Making the component
 * client-only with a deduped in-memory cache keeps it to a single fetch per
 * TTL window regardless of how many times it mounts or re-renders.
 */
const CACHE_TTL_MS = 5 * 60 * 1000;
let cache: { promise: Promise<PublicTeacher[]>; fetchedAt: number } | null = null;

export function fetchTeachersOnce(): Promise<PublicTeacher[]> {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.promise;
  }
  const promise = fetch(`${getApiBaseUrl()}/api/teachers`)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((d: { teachers?: PublicTeacher[] }) => d.teachers ?? [])
    .catch(() => [] as PublicTeacher[]);
  cache = { promise, fetchedAt: now };
  // If the network call ultimately fails, drop the cache so the next mount retries.
  promise.then((list) => {
    if (list.length === 0) cache = null;
  });
  return promise;
}

export function FacultyCarousel() {
  const [teachers, setTeachers] = useState<PublicTeacher[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetchTeachersOnce().then((list) => {
      if (alive) setTeachers(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!teachers || teachers.length === 0) return null;

  return (
    <section id="faculty" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading
          eyebrow="Our mentors"
          title="Meet the teachers your child will love"
          text="Mentors from IIT & NIT who make every concept simple, visual and fun."
        />
        <div className="mt-12">
          <FacultyCarouselClient teachers={teachers} />
        </div>
      </div>
    </section>
  );
}

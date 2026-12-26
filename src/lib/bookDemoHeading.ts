export function formatBatchDateRange(startsAt: Date, endsAt: Date): string {
  const s = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(startsAt);
  const e = new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(endsAt);
  const y1 = startsAt.getFullYear();
  const y2 = endsAt.getFullYear();
  if (y1 !== y2) {
    const sFull = new Intl.DateTimeFormat("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(startsAt);
    const eFull = new Intl.DateTimeFormat("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(endsAt);
    return `${sFull} – ${eFull}`;
  }
  return `${s} – ${e}`;
}

const ORDINAL: Record<number, string> = {
  1: "1st",
  2: "2nd",
  3: "3rd",
  4: "4th",
  5: "5th",
  6: "6th",
  7: "7th",
  8: "8th",
};

export function gradeToOrdinal(grade: number): string {
  return ORDINAL[grade] ?? `${grade}th`;
}

/** "Learn English · Class 3": the batch dates are shown on their own line under it. */
export function buildBookDemoHeading(programTitle: string, grade: number): string {
  const title = programTitle.trim() || "Program";
  return `${title} · Class ${grade}`;
}

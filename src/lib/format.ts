/** Dates on cards and post pages: ISO day in mono (2026-11-24), the same in every time zone. */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Long form for post headers: "November 24, 2026" (UTC). */
export function longDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const SITEMAP_EVENT_WINDOW = {
  monthsBefore: 6,
  monthsAfter: 12,
} as const;

export function shiftMonths(date: Date, months: number): Date {
  const shifted = new Date(date.getTime());
  const day = shifted.getUTCDate();
  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0),
  ).getUTCDate();
  shifted.setUTCDate(Math.min(day, lastDay));
  return shifted;
}

export function sitemapEventWindow(now: Date): { from: Date; to: Date } {
  return {
    from: shiftMonths(now, -SITEMAP_EVENT_WINDOW.monthsBefore),
    to: shiftMonths(now, SITEMAP_EVENT_WINDOW.monthsAfter),
  };
}

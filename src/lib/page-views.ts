/**
 * Pure helpers for the visit log: what the beacon may record, and how the
 * admin stats page shapes what comes back. No DB access — see
 * `page-view-stats.ts` for the queries and `app/api/views` for the writer.
 */

/** Same cap as `page_views.path`'s check in schema.sql. */
export const MAX_VIEW_PATH_LENGTH = 300;

/** Owner-only screens and non-page routes are never counted. */
const UNTRACKED_PREFIXES = ['/admin', '/login', '/media', '/api'] as const;

export const VIEW_RANGES = [7, 30, 90] as const;
export type ViewRange = (typeof VIEW_RANGES)[number];
export const DEFAULT_VIEW_RANGE: ViewRange = 30;

const SEOUL_TIME_ZONE = 'Asia/Seoul';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ViewBeacon {
  path: string;
  referrerHost: string | null;
}

export interface DailyViews {
  /** `YYYY-MM-DD` in Seoul time. */
  day: string;
  views: number;
  visitors: number;
}

export interface ViewSummary {
  todayViews: number;
  todayVisitors: number;
  views: number;
  /** Sum of each day's unique visitors — the hash rotates daily, so a range can't dedupe across days. */
  visitors: number;
}

function isUntracked(path: string): boolean {
  return UNTRACKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** The pathname to record, or `null` if this isn't a public page of this site. */
export function normalizeViewPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return null;

  const pathname = raw.split(/[?#]/, 1)[0];
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname;

  if (path.length > MAX_VIEW_PATH_LENGTH || isUntracked(path)) return null;
  return path;
}

export function isTrackedPath(path: string): boolean {
  return normalizeViewPath(path) !== null;
}

/** The referring site's host, or `null` for a direct visit, an in-site move, or a non-web referrer. */
export function toReferrerHost(raw: unknown, ownHost: string): string | null {
  if (typeof raw !== 'string' || raw.length === 0) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase();
  return host === ownHost.toLowerCase() ? null : host;
}

/** Reads the beacon body. Anything malformed or untracked is `null` — the route answers it without writing. */
export function parseViewBeacon(body: string, ownHost: string): ViewBeacon | null {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;

  const { path, referrer } = data as Record<string, unknown>;
  const normalized = normalizeViewPath(path);
  if (normalized === null) return null;

  return { path: normalized, referrerHost: toReferrerHost(referrer, ownHost) };
}

/** `?range=` → one of the offered ranges; anything else is the default. */
export function parseRangeParam(value: string | string[] | undefined): ViewRange {
  const days = Number(value);
  return VIEW_RANGES.find((range) => range === days) ?? DEFAULT_VIEW_RANGE;
}

const seoulDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: SEOUL_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Today's date in Seoul as `YYYY-MM-DD` — the same day boundary the DB groups by. */
export function todayInSeoul(now: Date = new Date()): string {
  return seoulDayFormatter.format(now);
}

function shiftDay(day: string, offset: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + offset * DAY_MS).toISOString().slice(0, 10);
}

/** One entry per day of the range, oldest first, with zeros where nobody came. */
export function fillDailySeries(rows: readonly DailyViews[], days: number, today: string): DailyViews[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  return Array.from({ length: days }, (_, index) => {
    const day = shiftDay(today, index - (days - 1));
    const row = byDay.get(day);
    return { day, views: row?.views ?? 0, visitors: row?.visitors ?? 0 };
  });
}

/** Today is the series' last entry. */
export function summarizeDaily(series: readonly DailyViews[]): ViewSummary {
  const today = series.at(-1);
  return {
    todayViews: today?.views ?? 0,
    todayVisitors: today?.visitors ?? 0,
    views: series.reduce((sum, point) => sum + point.views, 0),
    visitors: series.reduce((sum, point) => sum + point.visitors, 0),
  };
}

/** Recorded paths keep their percent-encoding; show Korean slugs as text. */
export function displayPath(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

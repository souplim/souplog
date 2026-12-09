import 'server-only';
import { fillDailySeries, todayInSeoul, type DailyViews, type ViewRange } from '~/lib/page-views';
import { createClient } from '~/lib/supabase/server';

/** How many rows each ranking shows. */
const TOP_LIMIT = 10;

export interface RankedViews {
  label: string;
  views: number;
  visitors: number;
}

export interface PageViewStats {
  /** One entry per day of the range, oldest first. */
  daily: DailyViews[];
  topPaths: RankedViews[];
  topReferrers: RankedViews[];
}

/**
 * The owner's visit stats for the last `days` days (Seoul time). The three
 * RPCs run as the caller, so `page_views`' RLS keeps them empty for anyone
 * else — `requireUser()` in the admin layout is only the second lock.
 */
export async function getPageViewStats(days: ViewRange): Promise<PageViewStats> {
  const supabase = await createClient();

  const [daily, paths, referrers] = await Promise.all([
    supabase.rpc('page_view_daily', { p_days: days }),
    supabase.rpc('page_view_top_paths', { p_days: days, p_limit: TOP_LIMIT }),
    supabase.rpc('page_view_top_referrers', { p_days: days, p_limit: TOP_LIMIT }),
  ]);

  const error = daily.error ?? paths.error ?? referrers.error;
  if (error) {
    throw new Error(`방문 통계를 불러오지 못했습니다: ${error.message}`);
  }

  const dailyRows = (daily.data ?? []).map((row) => ({
    day: row.day,
    views: Number(row.views),
    visitors: Number(row.visitors),
  }));

  return {
    daily: fillDailySeries(dailyRows, days, todayInSeoul()),
    topPaths: (paths.data ?? []).map((row) => ({
      label: row.path,
      views: Number(row.views),
      visitors: Number(row.visitors),
    })),
    topReferrers: (referrers.data ?? []).map((row) => ({
      label: row.referrer_host,
      views: Number(row.views),
      visitors: Number(row.visitors),
    })),
  };
}

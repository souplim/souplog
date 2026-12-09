import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminPageTitle } from '~/components/page/PageHeading';
import { RangeTabs } from '~/components/page-views/RangeTabs';
import { ViewRanking } from '~/components/page-views/ViewRanking';
import { ViewSummary } from '~/components/page-views/ViewSummary';
import { VisitsChart } from '~/components/page-views/VisitsChart';
import { getPageViewStats } from '~/lib/page-view-stats';
import { displayPath, parseRangeParam, summarizeDaily } from '~/lib/page-views';

export const metadata: Metadata = { title: '방문 통계' };

interface AdminStatsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminStatsPage({ searchParams }: AdminStatsPageProps) {
  const days = parseRangeParam((await searchParams).range);
  const stats = await getPageViewStats(days);
  const summary = summarizeDaily(stats.daily);

  return (
    <div className="mx-auto max-w-[var(--page-width)] px-4 py-[var(--space-lg)] sm:px-6">
      <div className="mb-[var(--space-lg)] flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
        <AdminPageTitle className="mb-0">방문 통계</AdminPageTitle>
        <RangeTabs current={days} />
      </div>

      <ViewSummary summary={summary} days={days} />

      <section aria-labelledby="daily-visits-heading" className="mt-[var(--space-lg)]">
        <h2 id="daily-visits-heading" className="mb-[var(--space-xs)] font-heading text-[length:var(--text-lg)]">
          일별 방문
        </h2>
        <VisitsChart series={stats.daily} />
      </section>

      <div className="mt-[var(--space-lg)] grid gap-[var(--space-lg)] md:grid-cols-2">
        <ViewRanking
          id="top-pages-heading"
          title="많이 본 페이지"
          items={stats.topPaths}
          emptyText="아직 기록된 방문이 없습니다."
          renderLabel={(item) => (
            <Link href={item.label} className="hover:underline focus-visible:underline">
              {displayPath(item.label)}
            </Link>
          )}
        />
        <ViewRanking
          id="top-referrers-heading"
          title="유입 경로"
          items={stats.topReferrers}
          emptyText="다른 사이트에서 들어온 방문이 없습니다."
          renderLabel={(item) => item.label}
        />
      </div>

      <p className="mt-[var(--space-lg)] text-xs text-muted-foreground">
        방문자는 하루 단위로 셉니다. 관리자 본인의 방문은 세지 않습니다.
      </p>
    </div>
  );
}

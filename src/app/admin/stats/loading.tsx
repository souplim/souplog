import { Skeleton } from '~/components/ui/skeleton';

const FIGURE_COUNT = 4;
const RANK_ROWS = 5;
const RANK_WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-2/5', 'w-1/3'] as const;

/** Follows `page.tsx`: title row, four figures, the chart, then two rankings. */
export default function AdminStatsLoading() {
  return (
    <div role="status" className="mx-auto max-w-[var(--page-width)] px-4 py-[var(--space-lg)] sm:px-6">
      <span className="sr-only">방문 통계를 불러오는 중입니다.</span>
      <div className="mb-[var(--space-lg)] flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-9 w-44 rounded-lg" />
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {Array.from({ length: FIGURE_COUNT }, (_, index) => (
          <div key={index} className="bg-background p-[var(--space-sm)]">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="mt-[var(--space-3xs)] h-8 w-12" />
          </div>
        ))}
      </div>

      <Skeleton className="mt-[var(--space-lg)] mb-[var(--space-xs)] h-7 w-24" />
      <Skeleton className="h-56 w-full" />

      <div className="mt-[var(--space-lg)] grid gap-[var(--space-lg)] md:grid-cols-2">
        {['pages', 'referrers'].map((key) => (
          <div key={key}>
            <Skeleton className="mb-[var(--space-xs)] h-7 w-28" />
            <div className="space-y-[var(--space-2xs)]">
              {RANK_WIDTHS.slice(0, RANK_ROWS).map((width) => (
                <Skeleton key={width} className={`h-7 ${width}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

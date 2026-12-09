'use client';

import dynamic from 'next/dynamic';

import { Skeleton } from '~/components/ui/skeleton';
import type { DailyViews } from '~/lib/page-views';

interface VisitsChartProps {
  series: DailyViews[];
}

/**
 * recharts loads after the page, client-only — the plot is aria-hidden and the
 * figcaption reads out every day. The skeleton holds the plot's height.
 */
const VisitsPlot = dynamic(() => import('./VisitsPlot'), {
  ssr: false,
  loading: () => <Skeleton className="h-56 w-full" aria-hidden="true" />,
});

/** Daily visitors over the chosen range. */
export function VisitsChart({ series }: VisitsChartProps) {
  return (
    <figure className="min-w-0">
      <VisitsPlot series={series} />
      <figcaption className="sr-only">
        일별 방문자와 조회수:{' '}
        {series.map((point) => `${point.day} 방문자 ${point.visitors}명, 조회 ${point.views}회`).join('; ')}
      </figcaption>
    </figure>
  );
}

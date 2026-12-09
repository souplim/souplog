import Link from 'next/link';
import { cn } from 'cn';
import { DEFAULT_VIEW_RANGE, VIEW_RANGES, type ViewRange } from '~/lib/page-views';

interface RangeTabsProps {
  current: ViewRange;
}

const STATS_PATH = '/admin/stats';

/**
 * The period picker as plain links, so the choice lives in `?range=` and a
 * reload keeps it. The default range keeps a clean URL. The selected segment
 * lifts with a ring, not a shadow.
 */
export function RangeTabs({ current }: RangeTabsProps) {
  return (
    <nav aria-label="기간" className="inline-flex rounded-lg bg-muted p-[var(--space-3xs)]">
      {VIEW_RANGES.map((range) => {
        const isCurrent = range === current;
        return (
          <Link
            key={range}
            href={range === DEFAULT_VIEW_RANGE ? STATS_PATH : `${STATS_PATH}?range=${range}`}
            scroll={false}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              'rounded-md px-[var(--space-xs)] py-1 text-sm tabular-nums transition-colors duration-[var(--duration-fast)] outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              isCurrent
                ? 'bg-background text-foreground ring-1 ring-border'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {range}일
          </Link>
        );
      })}
    </nav>
  );
}

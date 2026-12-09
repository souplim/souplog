import type { ReactNode } from 'react';
import type { RankedViews } from '~/lib/page-view-stats';

interface ViewRankingProps {
  id: string;
  title: string;
  items: RankedViews[];
  /** Renders each row's label — a link for pages, plain text for referrers. */
  renderLabel: (item: RankedViews) => ReactNode;
  emptyText: string;
}

const numberFormatter = new Intl.NumberFormat('ko-KR');

/**
 * A ranked list with a bar behind each row's count, scaled to the top row.
 * Plain markup rather than a chart: ten labelled rows read better as a list,
 * and screen readers get it for free.
 */
export function ViewRanking({ id, title, items, renderLabel, emptyText }: ViewRankingProps) {
  const top = items[0]?.views ?? 0;

  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="mb-[var(--space-xs)] font-heading text-[length:var(--text-lg)]">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="border-t border-border pt-[var(--space-xs)] text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ol className="divide-y divide-border border-y border-border">
          {items.map((item) => (
            <li
              key={item.label}
              className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-[var(--space-sm)] py-[var(--space-2xs)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-0 rounded-sm bg-accent"
                style={{ width: `${top > 0 ? (item.views / top) * 100 : 0}%` }}
              />
              <span className="relative truncate pl-[var(--space-2xs)] text-sm">{renderLabel(item)}</span>
              <span className="relative text-right text-xs text-muted-foreground tabular-nums">
                <span className="text-foreground">{numberFormatter.format(item.views)}</span>회 ·{' '}
                {numberFormatter.format(item.visitors)}명
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

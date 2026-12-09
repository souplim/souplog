import { cn } from 'cn';
import type { ViewSummary as Summary } from '~/lib/page-views';

interface ViewSummaryProps {
  summary: Summary;
  days: number;
}

const numberFormatter = new Intl.NumberFormat('ko-KR');

/**
 * Four figures in one ruled row: today on the left, the whole range on the
 * right. Visitors lead each pair — they're the number the page is for.
 */
export function ViewSummary({ summary, days }: ViewSummaryProps) {
  const figures = [
    { label: '오늘 방문자', value: summary.todayVisitors, isLead: true },
    { label: '오늘 조회수', value: summary.todayViews, isLead: false },
    { label: `${days}일 방문자`, value: summary.visitors, isLead: true },
    { label: `${days}일 조회수`, value: summary.views, isLead: false },
  ];

  // gap-px over a border-colored grid draws the rules between cells, so they
  // stay right whether the row wraps into two columns or runs as four.
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
      {figures.map((figure) => (
        <div key={figure.label} className="bg-background p-[var(--space-sm)]">
          <dt className="text-xs text-muted-foreground">{figure.label}</dt>
          <dd
            className={cn(
              'mt-[var(--space-3xs)] text-[length:var(--text-title)] tabular-nums',
              figure.isLead ? 'font-semibold' : 'text-muted-foreground',
            )}
          >
            {numberFormatter.format(figure.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

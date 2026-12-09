'use client';

import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from 'recharts';

import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '~/components/ui/chart';
import type { DailyViews } from '~/lib/page-views';

export interface VisitsPlotProps {
  series: DailyViews[];
}

const chartConfig = {
  visitors: { label: '방문자', color: 'var(--color-accent)' },
  views: { label: '조회수', color: 'var(--color-text-muted)' },
} satisfies ChartConfig;

const Y_AXIS_WIDTH = 32;
const BAR_RADIUS: [number, number, number, number] = [3, 3, 0, 0];
const MAX_BAR_WIDTH = 24;

/** `2026-12-09` → `12.9`. */
function shortDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${Number(month)}.${Number(date)}`;
}

/**
 * The recharts half of `VisitsChart`, split out so recharts loads in its own
 * chunk. Visitors are the accent bars; views run over them as a thin muted
 * line, so the gap between the two shows how many pages each visitor read.
 */
export default function VisitsPlot({ series }: VisitsPlotProps) {
  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full" aria-hidden="true">
      <ComposedChart data={series} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={16}
          tickFormatter={shortDay}
          tick={{ fontSize: 11 }}
        />
        <YAxis tickLine={false} axisLine={false} width={Y_AXIS_WIDTH} allowDecimals={false} tick={{ fontSize: 11 }} />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent labelFormatter={(label) => shortDay(String(label))} />}
        />
        <Bar
          dataKey="visitors"
          fill="var(--color-visitors)"
          radius={BAR_RADIUS}
          maxBarSize={MAX_BAR_WIDTH}
          isAnimationActive={false}
        />
        <Line
          dataKey="views"
          type="monotone"
          stroke="var(--color-views)"
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ChartContainer>
  );
}

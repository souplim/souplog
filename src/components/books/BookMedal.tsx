import { Medal } from 'lucide-react';
import { cn } from 'cn';

interface BookMedalProps {
  /** 1, 2 or 3 — gold, silver, bronze. */
  rank: number;
  /** `sm` beside a shelf title, `lg` beside the book page's title. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Literal class names, so Tailwind sees each one.
const MEDAL_COLORS: Record<number, string> = {
  1: 'bg-[var(--color-medal-gold)]',
  2: 'bg-[var(--color-medal-silver)]',
  3: 'bg-[var(--color-medal-bronze)]',
};

const MEDAL_SIZES = {
  sm: { disc: 'size-5', icon: 'size-3' },
  md: { disc: 'size-8', icon: 'size-[1.125rem]' },
  lg: { disc: 'size-11', icon: 'size-6' },
} as const;

/**
 * A 올해의 책 medal: a gold, silver or bronze disc that names its place for
 * screen readers. It sits beside the title, never on the cover, so it hides nothing printed there.
 */
export function BookMedal({ rank, size = 'md', className }: BookMedalProps) {
  const label = `올해의 책 ${rank}위`;
  const { disc, icon } = MEDAL_SIZES[size];
  return (
    <span
      title={label}
      // relative: the sr-only label is absolute; without a positioned box here it anchors to the page,
      // escapes the shelf's horizontal scroller and widens the whole document on mobile.
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full text-[var(--color-medal-ink)]',
        disc,
        MEDAL_COLORS[rank],
        className,
      )}
    >
      <Medal className={icon} strokeWidth={2.25} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

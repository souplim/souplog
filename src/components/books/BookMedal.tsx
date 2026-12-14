import { cn } from 'cn';

interface BookMedalProps {
  /** 1, 2 or 3 — gold, silver, bronze. */
  rank: number;
  /** `sm` beside a shelf title, `md` on a 올해의 책 shelf cover's corner, `lg` on the book page's cover corner. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Gold, silver, bronze by place. Literal class names, so Tailwind sees each one. */
const MEDAL_COLORS: Record<number, string> = {
  1: 'bg-[var(--color-medal-gold)]',
  2: 'bg-[var(--color-medal-silver)]',
  3: 'bg-[var(--color-medal-bronze)]',
};

const MEDAL_SIZES = {
  sm: { disc: 'size-5', digit: 'text-[length:var(--text-2xs)]' },
  md: { disc: 'size-8', digit: 'text-[length:var(--text-sm)]' },
  lg: { disc: 'size-11', digit: 'text-[length:var(--text-lg)]' },
} as const;

/**
 * A 올해의 책 medal: a gold, silver or bronze disc printed with its place, named in full for
 * screen readers. On the 올해의 책 row and the book page it hangs off the cover's corner, covering only a
 * sliver; on the other shelf rows it leads the title instead.
 */
export function BookMedal({ rank, size = 'md', className }: BookMedalProps) {
  const label = `올해의 책 ${rank}위`;
  const { disc, digit } = MEDAL_SIZES[size];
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
      {/* The digit is for the eye; the sr-only label reads the full place. */}
      <span className={cn('leading-none font-semibold tabular-nums', digit)} aria-hidden="true">
        {rank}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

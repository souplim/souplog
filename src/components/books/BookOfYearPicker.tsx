'use client';

import { useState, useTransition } from 'react';
import { cn } from 'cn';
import { setBookOfYearAction } from '~/lib/actions/books';
import { BOOK_OF_YEAR_RANKS } from '~/lib/book-of-year';

interface BookOfYearPickerProps {
  bookId: string;
  /** The finish year — the year this book can be ranked in. */
  year: number;
  rank: number | null;
}

const OPTIONS = [null, ...BOOK_OF_YEAR_RANKS] as const;

function optionLabel(rank: number | null): string {
  return rank === null ? '없음' : `${rank}위`;
}

/**
 * The owner's pick of this book's place in its year's top three. Taking a
 * place another book holds moves that book off the list.
 */
export function BookOfYearPicker({ bookId, year, rank }: BookOfYearPickerProps) {
  const [isSaving, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function choose(next: number | null) {
    if (next === rank) return;
    setError(null);
    startTransition(async () => {
      const result = await setBookOfYearAction(bookId, next);
      if (result.error) setError(result.error);
    });
  }

  const labelId = `book-of-year-${bookId}`;

  return (
    <div>
      <p id={labelId} className="text-sm text-muted-foreground">
        {year}년 올해의 책
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-busy={isSaving}
        className="mt-[var(--space-2xs)] inline-flex rounded-lg bg-muted p-[var(--space-3xs)]"
      >
        {OPTIONS.map((option) => {
          const isCurrent = option === rank;
          return (
            <button
              key={optionLabel(option)}
              type="button"
              role="radio"
              aria-checked={isCurrent}
              disabled={isSaving}
              onClick={() => choose(option)}
              className={cn(
                'rounded-md px-[var(--space-xs)] py-1 text-sm tabular-nums transition-colors duration-[var(--duration-fast)] outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60',
                isCurrent
                  ? 'bg-background text-foreground ring-1 ring-border'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {optionLabel(option)}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-[var(--space-2xs)] text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

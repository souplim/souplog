import Link from 'next/link';
import { cn } from 'cn';
import type { RankedBook } from '~/lib/book-of-year';
import type { Book } from '~/lib/supabase/types';
import { BookCover } from './BookCover';
import { MEDAL_COLORS } from './BookMedal';

interface BooksOfYearProps {
  ranked: RankedBook<Book>[];
}

interface PodiumPlace {
  /** Visual slot: 2nd on the left, 1st in the middle, 3rd on the right. */
  order: string;
  height: string;
}

// Literal class names, so Tailwind sees each one.
const PODIUM_PLACES: Record<number, PodiumPlace> = {
  1: { order: 'order-2', height: 'h-[var(--podium-first)]' },
  2: { order: 'order-1', height: 'h-[var(--podium-second)]' },
  3: { order: 'order-3', height: 'h-[var(--podium-third)]' },
};

/**
 * The year's top three on a podium: covers the same size as the shelf rows,
 * standing on steps of 2nd · 1st · 3rd, with titles below the floor line.
 * The list stays in place order for screen readers; only the layout reorders.
 * Each column spans two subgrid rows, so steps share one floor and titles one top line.
 */
export function BooksOfYear({ ranked }: BooksOfYearProps) {
  return (
    <ol className="grid auto-cols-max grid-flow-col grid-rows-[auto_auto]">
      {ranked.map(({ rank, book }) => {
        const place = PODIUM_PLACES[rank];
        const href = `/books/${book.id}`;
        return (
          <li key={rank} className={`row-span-2 grid grid-rows-subgrid ${place.order}`}>
            <div className="self-end">
              {/* The title below is the link for keyboards and screen readers; the cover is a second target for the pointer. */}
              <Link href={href} tabIndex={-1} aria-hidden="true" className="block px-1 sm:px-[var(--space-xs)]">
                <BookCover
                  title={book.title}
                  cover={book.cover}
                  isPublic={book.is_public}
                  sizes="(min-width: 40rem) 112px, 88px"
                  className="w-22 sm:w-28"
                  isPriority
                />
              </Link>
              {/* The step itself wears the place's medal colour, with the place printed on it. */}
              <div
                className={cn(
                  'relative mt-[var(--space-2xs)] flex justify-center rounded-t-xs pt-[var(--space-2xs)] text-[var(--color-medal-ink)]',
                  MEDAL_COLORS[rank],
                  place.height,
                )}
              >
                <span
                  className="font-heading text-[length:var(--text-lg)] leading-none font-semibold tabular-nums"
                  aria-hidden="true"
                >
                  {rank}
                </span>
                <span className="sr-only">올해의 책 {rank}위</span>
              </div>
            </div>
            <div className="w-24 border-t border-border px-1 pt-[var(--space-2xs)] text-center sm:w-34 sm:px-[var(--space-xs)]">
              <Link
                href={href}
                className="line-clamp-2 rounded-xs text-xs leading-[var(--leading-tight)] font-semibold break-keep outline-none transition-colors duration-[var(--duration-fast)] hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {book.title}
              </Link>
              {book.author && (
                <p className="mt-0.5 truncate text-[length:var(--text-2xs)] text-muted-foreground">{book.author}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

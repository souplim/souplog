import { cn } from 'cn';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Book } from '~/lib/supabase/types';
import { BookCover } from './BookCover';
import { BookMedal } from './BookMedal';
import { ShelfRow } from './ShelfRow';

interface BookShelfProps {
  /** Names the shelf when remembering its scroll position; include the year. */
  shelfId: string;
  books: Book[];
  /** An extra line under the author, e.g. how long a book has been open. */
  renderNote?: (book: Book) => ReactNode;
  isPriority?: boolean;
  /** 올해의 책 places by book id — a placed book wears its medal. */
  ranks?: ReadonlyMap<string, number>;
  /**
   * Pin the medal to the cover's top-left corner instead of leading the title.
   * For the 올해의 책 row, where the place is the point; the medal hangs half off the corner so it hides little.
   */
  isMedalOnCover?: boolean;
}

/**
 * Books standing face-out on a single shelf that scrolls sideways, so a busy
 * section never pushes the rest of the page down.
 */
export function BookShelf({
  shelfId,
  books,
  renderNote,
  isPriority = false,
  ranks,
  isMedalOnCover = false,
}: BookShelfProps) {
  return (
    // Bleeds into the page gutter so covers slide out past the edge instead of stopping short of it.
    // The scroller clips overflow, so the top padding leaves room for the hover lift (and the corner medal riding on it).
    <ShelfRow
      shelfId={shelfId}
      className={cn(
        'shelf-row -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:gap-4 sm:px-6',
        isMedalOnCover ? 'pt-5' : 'pt-3',
      )}
    >
      {books.map((book) => (
        <li key={book.id} className="w-22 shrink-0 snap-start sm:w-28">
          <ShelfBook
            book={book}
            note={renderNote?.(book)}
            isPriority={isPriority}
            rank={ranks?.get(book.id)}
            isMedalOnCover={isMedalOnCover}
          />
        </li>
      ))}
    </ShelfRow>
  );
}

interface ShelfBookProps {
  book: Book;
  note: ReactNode;
  isPriority: boolean;
  rank?: number;
  isMedalOnCover: boolean;
}

function ShelfBook({ book, note, isPriority, rank, isMedalOnCover }: ShelfBookProps) {
  return (
    <Link href={`/books/${book.id}`} className="group block outline-none">
      {/* The lift moves this box, so a corner medal rises with its cover. */}
      <div className="relative transition-transform duration-[var(--duration-normal)] ease-[var(--ease-out-expo)] group-hover:-translate-y-2 group-focus-visible:-translate-y-2">
        <BookCover
          title={book.title}
          cover={book.cover}
          isPublic={book.is_public}
          sizes="(min-width: 40rem) 112px, 88px"
          className="group-focus-visible:ring-2 group-focus-visible:ring-ring"
          isPriority={isPriority}
        />
        {rank && isMedalOnCover && (
          // Hangs off the corner, ringed in the page colour, so it covers only a sliver of the printed cover.
          <BookMedal rank={rank} size="md" className="absolute -top-2 -left-2 ring-2 ring-background" />
        )}
      </div>
      {/* Elsewhere the medal leads the title instead of sitting on the cover, where it would hide the printed title. */}
      <div className="mt-2 flex items-start gap-1">
        {rank && !isMedalOnCover && <BookMedal rank={rank} size="sm" className="-mt-0.5" />}
        <p className="line-clamp-2 min-w-0 text-xs leading-[var(--leading-tight)] font-semibold break-keep transition-colors duration-[var(--duration-fast)] group-hover:text-accent-foreground">
          {book.title}
        </p>
      </div>
      {book.author && (
        <p className="mt-0.5 truncate text-[length:var(--text-2xs)] text-muted-foreground">{book.author}</p>
      )}
      {note && <p className="mt-0.5 text-[length:var(--text-2xs)] tabular-nums text-muted-foreground">{note}</p>}
    </Link>
  );
}

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { getCurrentUser } from '~/lib/auth';
import { booksOfYearFor, ranksByBook } from '~/lib/book-of-year';
import {
  BOOK_STATUS_LABELS,
  daysSince,
  resolveSummaryYear,
  sortByFinishedDate,
  summaryYearOf,
  summaryYears,
  todayInSeoul,
} from '~/lib/book-shelf';
import { getBookOfYearPicks, getBooks } from '~/lib/books';
import { getNavLabel, getPageHeading } from '~/lib/menus';
import { PageEyebrow, PageTitle } from '~/components/page/PageHeading';
import { BookShelf } from '~/components/books/BookShelf';
import { ShelfSummary } from '~/components/books/ShelfSummary';
import { StarRating } from '~/components/books/StarRating';
import { Button } from '~/components/ui/button';

export async function generateMetadata(): Promise<Metadata> {
  const [label, heading] = await Promise.all([getNavLabel('books'), getPageHeading('books')]);
  return { title: label, description: heading.description };
}

interface BooksPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BooksPage({ searchParams }: BooksPageProps) {
  const [books, picks, user, params, heading] = await Promise.all([
    getBooks(),
    getBookOfYearPicks(),
    getCurrentUser(),
    searchParams,
    getPageHeading('books'),
  ]);
  const today = todayInSeoul();
  const currentYear = Number(today.slice(0, 4));
  const years = summaryYears(books, currentYear);
  const summaryYear = resolveSummaryYear(params.year, years, currentYear);
  // Finished books follow the year picked in the summary; the ones being read or wished for show only this year.
  const booksInYear = books.filter((book) => summaryYearOf(book, currentYear) === summaryYear);
  const reading = booksInYear.filter((book) => book.status === 'reading');
  const finished = sortByFinishedDate(
    booksInYear.filter((book) => book.status === 'done'),
    'asc',
  );
  const wishlist = booksInYear.filter((book) => book.status === 'want');
  const ranks = ranksByBook(picks);
  const booksOfYear = booksOfYearFor(picks, books, summaryYear);

  return (
    <div className="mx-auto max-w-[var(--page-width)] px-4 py-[var(--space-xl)] sm:px-6">
      {/* Adding a book is about the whole shelf, not the year, so it sits by the title, outside the summary card.
          Centred on the title rather than the label, since the button is taller than the label. */}
      <header>
        <PageEyebrow>책장</PageEyebrow>
        <div className="flex items-center justify-between gap-[var(--space-sm)]">
          <PageTitle>{heading.title}</PageTitle>
          {user && (
            <Button asChild size="sm" className="shrink-0">
              <Link href="/admin/books/new">
                <Plus />책 추가
              </Link>
            </Button>
          )}
        </div>
        <p className="mt-[var(--space-sm)] max-w-[var(--content-width)] whitespace-pre-line text-muted-foreground text-pretty">
          {heading.description}
        </p>
      </header>

      <div className="mt-[var(--space-xl)]">
        <ShelfSummary books={books} year={summaryYear} years={years} currentYear={currentYear} />
      </div>

      <div className="mt-[var(--space-xl)] space-y-[var(--space-section)]">
        {/* Same order as the summary's counts: the year's best, then what was read, then the rest.
            A year without picks has nothing to show; the picker lives on each finished book's page. */}
        {booksOfYear.length > 0 && (
          <ShelfSection id="best" title="올해의 책" count={booksOfYear.length} empty="">
            {/* First place first, read left to right like every other shelf; the medal on each cover names the place. */}
            <BookShelf
              shelfId={`${summaryYear}-best`}
              books={booksOfYear.map(({ book }) => book)}
              ranks={ranks}
              isMedalOnCover
              isPriority
            />
          </ShelfSection>
        )}

        <ShelfSection
          id="finished"
          title={BOOK_STATUS_LABELS.done}
          count={finished.length}
          empty={`${summaryYear}년에 다 읽은 책이 없어요.`}
        >
          <BookShelf
            shelfId={`${summaryYear}-finished`}
            books={finished}
            ranks={ranks}
            // The first covers on screen load eagerly: the 올해의 책 row's when there is one, otherwise this row's.
            isPriority={booksOfYear.length === 0}
            renderNote={(book) => (book.rating ? <StarRating rating={book.rating} size="sm" /> : null)}
          />
        </ShelfSection>

        {summaryYear === currentYear && (
          <>
            <ShelfSection
              id="reading"
              title={BOOK_STATUS_LABELS.reading}
              count={reading.length}
              empty="지금 읽는 책이 없어요."
            >
              <BookShelf
                shelfId={`${summaryYear}-reading`}
                books={reading}
                renderNote={(book) => (book.started_at ? `${daysSince(book.started_at, today)}일째` : null)}
              />
            </ShelfSection>

            <ShelfSection
              id="wishlist"
              title={BOOK_STATUS_LABELS.want}
              count={wishlist.length}
              empty="꽂아둔 읽을 책이 없어요."
            >
              <BookShelf shelfId={`${summaryYear}-wishlist`} books={wishlist} />
            </ShelfSection>
          </>
        )}
      </div>
    </div>
  );
}

interface ShelfSectionProps {
  id: string;
  title: string;
  count: number;
  empty: string;
  children: ReactNode;
}

function ShelfSection({ id, title, count, empty, children }: ShelfSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <h2
        id={`${id}-heading`}
        className="mb-[var(--space-md)] flex items-baseline gap-2 font-heading text-[length:var(--text-title)] tracking-[var(--tracking-tight)]"
      >
        {title}
        <span className="text-sm font-normal tabular-nums text-muted-foreground">{count}</span>
      </h2>
      {count > 0 ? children : <p className="text-sm text-muted-foreground">{empty}</p>}
    </section>
  );
}

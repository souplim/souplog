import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getCurrentUser } from '~/lib/auth';
import { rankOfBook } from '~/lib/book-of-year';
import { BOOK_STATUS_LABELS, daysSince, todayInSeoul } from '~/lib/book-shelf';
import { getBookById, getBookOfYearPicks } from '~/lib/books';
import { getNavLabel } from '~/lib/menus';
import { formatDate } from '~/lib/date';
import { getPostImageUrl } from '~/lib/images';
import type { Book } from '~/lib/supabase/types';
import { BackToShelfLink } from '~/components/books/BackToShelfLink';
import { BookCover } from '~/components/books/BookCover';
import { BookMedal } from '~/components/books/BookMedal';
import { BookOfYearPicker } from '~/components/books/BookOfYearPicker';
import { BookProgressControls } from '~/components/books/BookProgressControls';
import { DeleteBookButton } from '~/components/books/DeleteBookButton';
import { StarRating } from '~/components/books/StarRating';
import { Badge } from '~/components/ui/badge';
import { EditIconLink } from '~/components/owner/OwnerActions';
import { PageColumn } from '~/components/page/PageColumn';
import { PageTitle } from '~/components/page/PageHeading';

interface BookPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { id } = await params;
  // RLS returns null for a hidden book unless the owner is asking.
  const book = await getBookById(id);
  if (!book) return { title: '책을 찾을 수 없습니다' };

  const description = book.note || [book.author, BOOK_STATUS_LABELS[book.status]].filter(Boolean).join(' · ');
  return {
    title: book.title,
    description,
    openGraph: {
      title: book.title,
      description,
      images: book.cover ? [getPostImageUrl(book.cover.path)] : undefined,
    },
  };
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;
  const [book, picks, user, shelfLabel] = await Promise.all([
    getBookById(id),
    getBookOfYearPicks(),
    getCurrentUser(),
    getNavLabel('books'),
  ]);
  if (!book) notFound();

  const isOwner = Boolean(user);
  const bookOfYear = rankOfBook(picks, book.id);
  // A pick's year is the finish year, so only a finished book with its date can be ranked.
  const finishYear = book.status === 'done' && book.finished_at ? Number(book.finished_at.slice(0, 4)) : null;
  const isPickerShown = isOwner && finishYear !== null;

  return (
    <PageColumn className="py-[var(--space-xl)]">
      <BackToShelfLink className="inline-flex items-center gap-1 rounded-xs text-sm text-muted-foreground outline-none transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {shelfLabel}
      </BackToShelfLink>

      <article className="mt-[var(--space-md)]">
        <div className="grid gap-[var(--space-md)] sm:grid-cols-[11rem_1fr] sm:gap-[var(--space-lg)]">
          {/* Like the 올해의 책 shelf row, the medal hangs off the cover's corner, covering only a sliver of it. */}
          <div className="relative w-40 self-start sm:w-44">
            <BookCover
              title={book.title}
              cover={book.cover}
              isPublic={book.is_public}
              sizes="(min-width: 40rem) 176px, 160px"
              isPriority
            />
            {bookOfYear && (
              <BookMedal rank={bookOfYear.rank} size="lg" className="absolute -top-3 -left-3 ring-2 ring-background" />
            )}
          </div>

          <div className="min-w-0">
            {/* Same as a post's byline: status on the left, owner actions flush right. */}
            <div className="mb-[var(--space-2xs)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-accent-foreground">{BOOK_STATUS_LABELS[book.status]}</span>
                {isOwner && !book.is_public && <Badge variant="outline">비공개</Badge>}
              </div>
              {isOwner && (
                <div className="-my-1 flex items-center gap-1">
                  <EditIconLink href={`/admin/books/${book.id}/edit`} />
                  <DeleteBookButton bookId={book.id} />
                </div>
              )}
            </div>
            <PageTitle size="headline">{book.title}</PageTitle>
            {(book.author || book.publisher) && (
              <p className="mt-2 text-[length:var(--text-base)] text-muted-foreground">
                {[book.author, book.publisher].filter(Boolean).join(' · ')}
              </p>
            )}

            {/* The owner's picker below already names this year's place, so the facts leave it out. */}
            <BookFacts book={book} bookOfYear={isPickerShown ? null : bookOfYear} />

            {isOwner && book.status !== 'done' && (
              <div className="mt-[var(--space-lg)]">
                <BookProgressControls bookId={book.id} status={book.status} />
              </div>
            )}

            {isOwner && finishYear !== null && (
              <div className="mt-[var(--space-lg)]">
                <BookOfYearPicker bookId={book.id} year={finishYear} rank={bookOfYear?.rank ?? null} />
              </div>
            )}
          </div>
        </div>

        {/* The note is the reader's own words, so it gets the full width below the facts instead of trailing them,
            set apart in the same shadowless card as the shelf summary. */}
        {book.note && (
          <section
            aria-labelledby="book-note-heading"
            className="mt-[var(--space-lg)] rounded-xl border border-border bg-card p-[var(--space-md)]"
          >
            <h2 id="book-note-heading" className="text-sm font-semibold text-muted-foreground">
              한 줄 감상
            </h2>
            <p className="mt-[var(--space-2xs)] text-[length:var(--text-base)] leading-[var(--leading-relaxed)] whitespace-pre-wrap text-pretty">
              {book.note}
            </p>
          </section>
        )}
      </article>
    </PageColumn>
  );
}

interface BookFactsProps {
  book: Book;
  bookOfYear: { year: number; rank: number } | null;
}

/** Only the facts the book's status has — a wished book shows just its length. */
function BookFacts({ book, bookOfYear }: BookFactsProps) {
  const today = todayInSeoul();

  return (
    <dl className="mt-[var(--space-md)] grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
      {book.started_at && (
        <>
          <dt className="text-muted-foreground">시작한 날</dt>
          <dd className="tabular-nums">
            {formatDate(book.started_at)}
            {book.status === 'reading' && (
              <span className="ml-2 text-muted-foreground">{daysSince(book.started_at, today)}일째</span>
            )}
          </dd>
        </>
      )}
      {book.finished_at && (
        <>
          <dt className="text-muted-foreground">다 읽은 날</dt>
          <dd className="tabular-nums">{formatDate(book.finished_at)}</dd>
        </>
      )}
      {book.total_pages && (
        <>
          <dt className="text-muted-foreground">쪽수</dt>
          <dd className="tabular-nums">{book.total_pages.toLocaleString('ko-KR')}쪽</dd>
        </>
      )}
      {book.rating && (
        <>
          <dt className="text-muted-foreground">별점</dt>
          <dd>
            <StarRating rating={book.rating} />
          </dd>
        </>
      )}
      {bookOfYear && (
        <>
          <dt className="text-muted-foreground">올해의 책</dt>
          <dd className="tabular-nums">
            {bookOfYear.year}년 {bookOfYear.rank}위
          </dd>
        </>
      )}
    </dl>
  );
}

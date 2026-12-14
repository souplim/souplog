import { sortByFinishedDate, type BookStatus } from '~/lib/book-shelf';

interface SummaryBook {
  status: BookStatus;
  finished_at: string | null;
}

export interface FeaturedBook<T> {
  book: T;
  /** `false` when nothing is being read and this is the last book finished. */
  isReading: boolean;
}

export interface AboutSummary<T> {
  featuredBook: FeaturedBook<T> | null;
}

/** The book shown in the About page's "읽는다" step. */
export function summarizeAbout<T extends SummaryBook>(books: readonly T[]): AboutSummary<T> {
  const finished = sortByFinishedDate(books.filter((book) => book.status === 'done'));
  const reading = books.find((book) => book.status === 'reading');

  let featuredBook: FeaturedBook<T> | null = null;
  if (reading) featuredBook = { book: reading, isReading: true };
  else if (finished[0]) featuredBook = { book: finished[0], isReading: false };

  return {
    featuredBook,
  };
}

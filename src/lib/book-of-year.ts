/**
 * Pure helpers for the yearly top three: which books won which place.
 * The picks come from `books_of_year`; a pick's year is its book's finish year.
 */

export const BOOK_OF_YEAR_RANKS = [1, 2, 3] as const;
export type BookOfYearRank = (typeof BOOK_OF_YEAR_RANKS)[number];

export interface BookOfYearPick {
  year: number;
  rank: number;
  book_id: string;
}

export interface RankedBook<T> {
  rank: number;
  book: T;
}

export function isBookOfYearRank(value: number): value is BookOfYearRank {
  return (BOOK_OF_YEAR_RANKS as readonly number[]).includes(value);
}

/** Each picked book's place. A book holds at most one, and its year is its finish year. */
export function ranksByBook(picks: readonly BookOfYearPick[]): Map<string, number> {
  return new Map(picks.map((pick) => [pick.book_id, pick.rank]));
}

/**
 * The year's picks matched to their books, first place first. A pick whose
 * book isn't in `books` (hidden from this viewer) is left out.
 */
export function booksOfYearFor<T extends { id: string }>(
  picks: readonly BookOfYearPick[],
  books: readonly T[],
  year: number,
): RankedBook<T>[] {
  const byId = new Map(books.map((book) => [book.id, book]));
  return picks
    .filter((pick) => pick.year === year)
    .toSorted((a, b) => a.rank - b.rank)
    .flatMap((pick) => {
      const book = byId.get(pick.book_id);
      return book ? [{ rank: pick.rank, book }] : [];
    });
}

/** The place a book holds, if any — a book holds at most one. */
export function rankOfBook(picks: readonly BookOfYearPick[], bookId: string): { year: number; rank: number } | null {
  const pick = picks.find((entry) => entry.book_id === bookId);
  return pick ? { year: pick.year, rank: pick.rank } : null;
}

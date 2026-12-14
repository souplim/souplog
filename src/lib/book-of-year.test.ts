import { describe, expect, it } from 'vitest';
import { booksOfYearFor, isBookOfYearRank, rankOfBook, ranksByBook, type BookOfYearPick } from './book-of-year';

const PICKS: BookOfYearPick[] = [
  { year: 2026, rank: 2, book_id: 'b' },
  { year: 2026, rank: 1, book_id: 'a' },
  { year: 2025, rank: 1, book_id: 'c' },
];

const BOOKS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('booksOfYearFor', () => {
  it('returns the year’s picks with their books, first place first', () => {
    expect(booksOfYearFor(PICKS, BOOKS, 2026)).toEqual([
      { rank: 1, book: { id: 'a' } },
      { rank: 2, book: { id: 'b' } },
    ]);
  });

  it('drops a pick whose book the viewer cannot see', () => {
    const picks = [...PICKS, { year: 2026, rank: 3, book_id: 'hidden' }];
    expect(booksOfYearFor(picks, BOOKS, 2026).map((entry) => entry.rank)).toEqual([1, 2]);
  });

  it('returns nothing for a year without picks', () => {
    expect(booksOfYearFor(PICKS, BOOKS, 2024)).toEqual([]);
  });
});

describe('ranksByBook', () => {
  it('maps each picked book to its place, across years', () => {
    const ranks = ranksByBook(PICKS);
    expect(ranks.get('a')).toBe(1);
    expect(ranks.get('b')).toBe(2);
    expect(ranks.get('c')).toBe(1);
  });

  it('has no place for a book that was never picked', () => {
    expect(ranksByBook(PICKS).get('z')).toBeUndefined();
  });
});

describe('rankOfBook', () => {
  it('finds the rank a book holds', () => {
    expect(rankOfBook(PICKS, 'c')).toEqual({ year: 2025, rank: 1 });
  });

  it('returns null for a book that was never picked', () => {
    expect(rankOfBook(PICKS, 'z')).toBeNull();
  });
});

describe('isBookOfYearRank', () => {
  it('accepts 1, 2 and 3 only', () => {
    expect([1, 2, 3].every(isBookOfYearRank)).toBe(true);
    expect([0, 4, 1.5, Number.NaN].some(isBookOfYearRank)).toBe(false);
  });
});

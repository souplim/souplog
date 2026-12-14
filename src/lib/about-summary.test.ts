import { describe, expect, it } from 'vitest';
import { summarizeAbout } from './about-summary';

const book = (title: string, status: 'want' | 'reading' | 'done', finished_at: string | null = null) => ({
  title,
  status,
  finished_at,
});

describe('summarizeAbout', () => {
  it('features the book being read now', () => {
    const summary = summarizeAbout([book('A', 'done', '2025-01-02'), book('B', 'reading')]);
    expect(summary.featuredBook).toEqual({ book: book('B', 'reading'), isReading: true });
  });

  it('falls back to the most recently finished book', () => {
    const summary = summarizeAbout([
      book('A', 'done', '2024-01-02'),
      book('C', 'done', '2025-06-01'),
      book('D', 'want'),
    ]);
    expect(summary.featuredBook).toEqual({ book: book('C', 'done', '2025-06-01'), isReading: false });
  });

  it('features nothing when only wished-for books are on the shelf', () => {
    expect(summarizeAbout([book('D', 'want')]).featuredBook).toBeNull();
  });
});

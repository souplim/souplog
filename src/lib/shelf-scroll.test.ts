// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPreviousPage, readShelfScroll, saveShelfScroll } from './shelf-scroll';

function visit(urls: string[], index = urls.length - 1) {
  const entries = urls.map((url, position) => ({ key: `entry-${position}`, index: position, url }));
  vi.stubGlobal('navigation', { currentEntry: entries[index], entries: () => entries });
}

const SHELF = 'https://blog.test/books?year=2025';
const BOOK = 'https://blog.test/books/1';

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('shelf scroll', () => {
  it('같은 방문 기록으로 돌아오면 선반 위치를 돌려준다', () => {
    visit([SHELF]);
    saveShelfScroll('2025-finished', 420);
    visit([SHELF, BOOK]);
    expect(readShelfScroll('2025-finished')).toBeNull();
    visit([SHELF, BOOK], 0);
    expect(readShelfScroll('2025-finished')).toBe(420);
    expect(readShelfScroll('2025-reading')).toBeNull();
  });

  it('Navigation API가 없으면 저장하지 않는다', () => {
    saveShelfScroll('2025-finished', 420);
    expect(readShelfScroll('2025-finished')).toBeNull();
    expect(isPreviousPage('/books')).toBe(false);
  });
});

describe('isPreviousPage', () => {
  it('바로 앞 기록이 그 경로일 때만 참이다', () => {
    visit([SHELF, BOOK]);
    expect(isPreviousPage('/books')).toBe(true);
    visit([SHELF, BOOK, BOOK]);
    expect(isPreviousPage('/books')).toBe(false);
    visit([BOOK]);
    expect(isPreviousPage('/books')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  displayPath,
  fillDailySeries,
  isTrackedPath,
  normalizeViewPath,
  parseRangeParam,
  parseViewBeacon,
  summarizeDaily,
  toReferrerHost,
  todayInSeoul,
} from './page-views';

describe('normalizeViewPath', () => {
  it('keeps a plain page path', () => {
    expect(normalizeViewPath('/posts/hello')).toBe('/posts/hello');
    expect(normalizeViewPath('/')).toBe('/');
  });

  it('drops the query, the hash and a trailing slash', () => {
    expect(normalizeViewPath('/posts?q=책#top')).toBe('/posts');
    expect(normalizeViewPath('/books/')).toBe('/books');
  });

  it('rejects anything that is not a same-site path', () => {
    expect(normalizeViewPath('https://evil.example/')).toBeNull();
    expect(normalizeViewPath('//evil.example')).toBeNull();
    expect(normalizeViewPath('posts')).toBeNull();
    expect(normalizeViewPath(42)).toBeNull();
    expect(normalizeViewPath(`/${'a'.repeat(300)}`)).toBeNull();
  });

  it('skips the owner-only and non-page routes', () => {
    expect(normalizeViewPath('/admin/stats')).toBeNull();
    expect(normalizeViewPath('/login')).toBeNull();
    expect(normalizeViewPath('/media/post-images/a.png')).toBeNull();
    expect(normalizeViewPath('/api/views')).toBeNull();
  });

  it('does not mistake a path that merely starts with the same letters', () => {
    expect(normalizeViewPath('/administration')).toBe('/administration');
  });
});

describe('isTrackedPath', () => {
  it('agrees with normalizeViewPath', () => {
    expect(isTrackedPath('/about')).toBe(true);
    expect(isTrackedPath('/admin')).toBe(false);
  });
});

describe('toReferrerHost', () => {
  it('keeps only the host of an outside referrer', () => {
    expect(toReferrerHost('https://www.google.com/search?q=x', 'souplog.dev')).toBe('www.google.com');
  });

  it('treats the blog itself and empty values as no referrer', () => {
    expect(toReferrerHost('https://souplog.dev/posts', 'souplog.dev')).toBeNull();
    expect(toReferrerHost('', 'souplog.dev')).toBeNull();
    expect(toReferrerHost(undefined, 'souplog.dev')).toBeNull();
  });

  it('ignores non-web schemes and garbage', () => {
    expect(toReferrerHost('android-app://com.x', 'souplog.dev')).toBeNull();
    expect(toReferrerHost('not a url', 'souplog.dev')).toBeNull();
  });
});

describe('parseViewBeacon', () => {
  it('reads the path and the outside referrer', () => {
    const body = JSON.stringify({ path: '/books', referrer: 'https://t.co/abc' });
    expect(parseViewBeacon(body, 'souplog.dev')).toEqual({ path: '/books', referrerHost: 't.co' });
  });

  it('returns null for a malformed or untracked beacon', () => {
    expect(parseViewBeacon('{', 'souplog.dev')).toBeNull();
    expect(parseViewBeacon('null', 'souplog.dev')).toBeNull();
    expect(parseViewBeacon(JSON.stringify({ path: '/admin' }), 'souplog.dev')).toBeNull();
  });
});

describe('parseRangeParam', () => {
  it('accepts the offered ranges and falls back to 30 days', () => {
    expect(parseRangeParam('7')).toBe(7);
    expect(parseRangeParam('90')).toBe(90);
    expect(parseRangeParam('365')).toBe(30);
    expect(parseRangeParam(undefined)).toBe(30);
    expect(parseRangeParam(['7', '90'])).toBe(30);
  });
});

describe('todayInSeoul', () => {
  it('uses the Seoul calendar day, not UTC', () => {
    // 2026-12-09 16:30 UTC is already the 10th in Seoul.
    expect(todayInSeoul(new Date('2026-12-09T16:30:00Z'))).toBe('2026-12-10');
    expect(todayInSeoul(new Date('2026-12-09T14:59:00Z'))).toBe('2026-12-09');
  });
});

describe('fillDailySeries', () => {
  it('fills days without visits with zeros, oldest first', () => {
    const rows = [{ day: '2026-12-08', views: 5, visitors: 2 }];
    expect(fillDailySeries(rows, 3, '2026-12-09')).toEqual([
      { day: '2026-12-07', views: 0, visitors: 0 },
      { day: '2026-12-08', views: 5, visitors: 2 },
      { day: '2026-12-09', views: 0, visitors: 0 },
    ]);
  });

  it('crosses month boundaries', () => {
    const series = fillDailySeries([], 3, '2026-03-01');
    expect(series.map((point) => point.day)).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });
});

describe('summarizeDaily', () => {
  it('splits out today and totals the range', () => {
    const series = [
      { day: '2026-12-08', views: 5, visitors: 2 },
      { day: '2026-12-09', views: 3, visitors: 1 },
    ];
    expect(summarizeDaily(series)).toEqual({ todayViews: 3, todayVisitors: 1, views: 8, visitors: 3 });
  });

  it('is all zeros for an empty series', () => {
    expect(summarizeDaily([])).toEqual({ todayViews: 0, todayVisitors: 0, views: 0, visitors: 0 });
  });
});

describe('displayPath', () => {
  it('decodes Korean slugs and survives a broken escape', () => {
    expect(displayPath('/posts/%ED%95%9C%EA%B8%80')).toBe('/posts/한글');
    expect(displayPath('/posts/%E0%A4%A')).toBe('/posts/%E0%A4%A');
  });
});

'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { isTrackedPath } from '~/lib/page-views';

const VIEWS_ENDPOINT = '/api/views';

/**
 * Sends one beacon per page a visitor opens, including client-side moves.
 * `document.referrer` stays fixed to the landing page's referrer for the whole
 * visit, so only the first view carries it — otherwise every later page would
 * be credited to the same outside site.
 *
 * Rendered only for signed-out visitors (see the root layout); the DB function
 * also skips the owner, in case a session goes unnoticed here.
 */
export function PageViewTracker() {
  const pathname = usePathname();
  const isFirstViewRef = useRef(true);

  useEffect(() => {
    const referrer = isFirstViewRef.current ? document.referrer : '';
    isFirstViewRef.current = false;
    if (!isTrackedPath(pathname)) return;

    const body = new Blob([JSON.stringify({ path: pathname, referrer })], { type: 'application/json' });
    navigator.sendBeacon(VIEWS_ENDPOINT, body);
  }, [pathname]);

  return null;
}

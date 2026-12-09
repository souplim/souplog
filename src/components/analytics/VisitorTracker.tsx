import { getCurrentUser } from '~/lib/auth';
import { PageViewTracker } from '~/components/analytics/PageViewTracker';

/**
 * Mounts the page-view beacon for visitors only, so the owner's own browsing
 * never reaches `/api/views`. `getCurrentUser` is cached per request and the
 * Header already asks, so this costs no extra round trip. An auth failure
 * counts as a visitor — the DB function still skips the owner.
 */
export async function VisitorTracker() {
  const user = await getCurrentUser().catch(() => null);
  return user ? null : <PageViewTracker />;
}

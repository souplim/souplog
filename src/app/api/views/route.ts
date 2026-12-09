import { NextResponse, userAgent, type NextRequest } from 'next/server';
import { parseViewBeacon } from '~/lib/page-views';
import { createClient } from '~/lib/supabase/server';

/**
 * Receives `PageViewTracker`'s beacon and hands it to `record_page_view`,
 * which hashes the visitor with the day's salt and drops the owner's own
 * visits. `proxy.ts` skips `/api`, so this route caps its own body.
 *
 * The beacon never reads the answer, so every outcome is a bare status code.
 */

const MAX_BODY_BYTES = 2048;

function empty(status: number) {
  return new NextResponse(null, { status });
}

/** First hop of `x-forwarded-for` — Vercel sets it to the client address. Never stored, only hashed. */
function clientAddress(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';
}

export async function POST(request: NextRequest) {
  // Crawlers that run scripts would otherwise inflate the counts.
  if (userAgent(request).isBot) return empty(204);

  // sendBeacon is same-origin; a cross-site post is someone else's page.
  const origin = request.headers.get('origin');
  if (origin !== null && origin !== request.nextUrl.origin) return empty(403);

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return empty(413);
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) return empty(413);

  const beacon = parseViewBeacon(body, request.nextUrl.hostname);
  if (beacon === null) return empty(400);

  const supabase = await createClient();
  const { error } = await supabase.rpc('record_page_view', {
    p_path: beacon.path,
    p_client: `${clientAddress(request)}|${request.headers.get('user-agent') ?? ''}`,
    p_referrer_host: beacon.referrerHost,
  });

  if (error) {
    console.error('방문 기록 실패:', error.message);
    return empty(500);
  }
  return empty(204);
}

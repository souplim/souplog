/**
 * Built per-request in `proxy.ts` with a fresh nonce, so inline scripts
 * (next-themes' anti-flash snippet) can run without a blanket 'unsafe-inline'.
 *
 * Dev builds add 'unsafe-eval': Next.js dev mode (Fast Refresh/Turbopack HMR)
 * and React's dev-mode callstack reconstruction rely on eval(). Production
 * never uses eval(), so the directive stays tight there.
 */
export function buildCsp(nonce: string): string {
  const scriptSrc =
    process.env.NODE_ENV === 'production'
      ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`;

  return [
    `default-src 'self'`,
    scriptSrc,
    `style-src 'self' 'unsafe-inline'`,
    // blob: covers the local previews the post form shows for photos that
    // haven't been uploaded yet. search1.kakaocdn.net serves the thumbnails in
    // the book form's search results — a picked cover is copied into Supabase
    // on save, so the shelf itself never loads from there. Stored images come
    // from the app's own /media route, so Supabase isn't listed.
    `img-src 'self' data: blob: https://search1.kakaocdn.net`,
    `font-src 'self'`,
    `connect-src 'self' https://*.supabase.co`,
    // The pdf.js worker for attachment previews, served from /pdfjs/.
    `worker-src 'self'`,
    `frame-src 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
  ].join('; ');
}

/**
 * The pdf.js worker (`/pdfjs/pdf.worker.min.mjs`) runs under the policy of its
 * own response, not the page's. It fetches CMaps, fonts and decoders from
 * /pdfjs/ and compiles the JBIG2/JPEG 2000/ICC decoders as WebAssembly —
 * 'wasm-unsafe-eval' allows that and nothing else (no JS eval). The page
 * itself never gets 'wasm-unsafe-eval'.
 */
export const PDF_WORKER_CSP = [
  `default-src 'self'`,
  `script-src 'self' 'wasm-unsafe-eval'`,
  `object-src 'none'`,
  `base-uri 'none'`,
].join('; ');

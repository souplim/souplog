/**
 * Copies the pdf.js worker and data files from the installed pdfjs-dist into
 * public/pdfjs/, so the attachment previewer loads them from our own origin
 * and they always match the library version in the bundle. Runs before
 * `next dev` and `next build`; the output is git-ignored.
 */
import { cp, mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sourceRoot = dirname(require.resolve('pdfjs-dist/package.json'));
const targetRoot = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'pdfjs');

const ENTRIES = ['build/pdf.worker.min.mjs', 'cmaps', 'standard_fonts', 'wasm', 'iccs'];

await rm(targetRoot, { recursive: true, force: true });
await mkdir(targetRoot, { recursive: true });

for (const entry of ENTRIES) {
  const name = entry.split('/').pop();
  await cp(join(sourceRoot, entry), join(targetRoot, name), { recursive: true });
}

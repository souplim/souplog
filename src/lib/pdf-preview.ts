/**
 * pdf.js loads its worker and data files (CMaps for CJK text, standard
 * fonts, wasm image decoders) by URL. `scripts/copy-pdfjs-assets.mjs` copies
 * them from the installed `pdfjs-dist` into `public/pdfjs/` before dev and
 * build, so they always match the library version and come from our origin.
 */
export const PDFJS_ASSET_PATH = '/pdfjs/';

export const PDFJS_ASSET_URLS = {
  worker: `${PDFJS_ASSET_PATH}pdf.worker.min.mjs`,
  cMaps: `${PDFJS_ASSET_PATH}cmaps/`,
  standardFonts: `${PDFJS_ASSET_PATH}standard_fonts/`,
  wasm: `${PDFJS_ASSET_PATH}wasm/`,
  iccs: `${PDFJS_ASSET_PATH}iccs/`,
} as const;

/** Beyond 3x the canvas gets memory-heavy without looking any sharper. */
const MAX_DEVICE_PIXEL_RATIO = 3;

interface RenderScaleInput {
  containerWidth: number;
  /** The page's width at scale 1, in PDF points. */
  pageWidth: number;
  devicePixelRatio: number;
}

interface RenderScale {
  /** Scale for the page's on-screen (CSS) size. */
  cssScale: number;
  /** Scale for the canvas bitmap, so text stays sharp on dense screens. */
  pixelScale: number;
}

export function getPdfRenderScale({ containerWidth, pageWidth, devicePixelRatio }: RenderScaleInput): RenderScale {
  const cssScale = containerWidth / pageWidth;
  const density = Math.min(devicePixelRatio > 0 ? devicePixelRatio : 1, MAX_DEVICE_PIXEL_RATIO);
  return { cssScale, pixelScale: cssScale * density };
}

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  PasswordException: '암호가 걸린 PDF는 미리 볼 수 없습니다. 파일을 내려받아 열어 주세요.',
  InvalidPDFException: 'PDF 파일을 읽을 수 없습니다. 파일을 내려받아 열어 주세요.',
};

/** Shared by every previewer for failures that need no specific explanation. */
export const PREVIEW_FALLBACK_ERROR_MESSAGE = '미리 보기를 불러오지 못했습니다. 파일을 내려받아 열어 주세요.';

/** A reader-facing message for a pdf.js failure; never the raw error text. */
export function getPdfPreviewErrorMessage(error: unknown): string {
  const name =
    typeof error === 'object' && error !== null && 'name' in error && typeof error.name === 'string' ? error.name : '';
  return ERROR_MESSAGES[name] ?? PREVIEW_FALLBACK_ERROR_MESSAGE;
}

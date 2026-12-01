'use client';

import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy, type RenderTask } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';

import { Skeleton } from '~/components/ui/skeleton';
import { getPdfPreviewErrorMessage, getPdfRenderScale, PDFJS_ASSET_URLS } from '~/lib/pdf-preview';

GlobalWorkerOptions.workerSrc = PDFJS_ASSET_URLS.worker;

/** Start drawing a page this far before it scrolls into view. */
const PRERENDER_MARGIN = '100% 0px';

type DocumentState =
  | { status: 'loading' }
  | { status: 'ready'; pdf: PDFDocumentProxy; firstPageRatio: number }
  | { status: 'error'; message: string };

interface PdfDocumentProps {
  /** Same-origin media URL; fetched with the viewer's cookies so RLS applies. */
  url: string;
  downloadUrl: string;
}

/**
 * Draws every page of a PDF onto canvases with pdf.js. Pages render lazily as
 * they near the viewport, so a long document doesn't decode all at once.
 * Loaded only through `next/dynamic` — pdf.js stays out of the first bundle.
 */
export default function PdfDocument({ url, downloadUrl }: PdfDocumentProps) {
  const [state, setState] = useState<DocumentState>({ status: 'loading' });
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadingTask = getDocument({
      url,
      cMapUrl: PDFJS_ASSET_URLS.cMaps,
      standardFontDataUrl: PDFJS_ASSET_URLS.standardFonts,
      wasmUrl: PDFJS_ASSET_URLS.wasm,
      iccUrl: PDFJS_ASSET_URLS.iccs,
      enableXfa: false,
    });
    let isCancelled = false;

    loadingTask.promise
      .then(async (pdf) => {
        const firstPage = await pdf.getPage(1);
        const { width, height } = firstPage.getViewport({ scale: 1 });
        if (!isCancelled) setState({ status: 'ready', pdf, firstPageRatio: height / width });
      })
      .catch((error: unknown) => {
        if (!isCancelled) setState({ status: 'error', message: getPdfPreviewErrorMessage(error) });
      });

    return () => {
      isCancelled = true;
      void loadingTask.destroy();
    };
  }, [url]);

  if (state.status === 'loading') {
    return (
      <div role="status" className="flex flex-col gap-[var(--space-sm)] p-[var(--space-sm)]">
        <Skeleton className="aspect-[1/1.414] w-full" />
        <span className="sr-only">PDF를 불러오는 중…</span>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-[var(--space-2xs)] p-[var(--space-lg)] text-center">
        <p className="text-[length:var(--text-sm)] text-muted-foreground">{state.message}</p>
        <a
          href={downloadUrl}
          className="text-[length:var(--text-sm)] text-[var(--color-accent)] underline underline-offset-4"
        >
          파일 내려받기
        </a>
      </div>
    );
  }

  const pageNumbers = Array.from({ length: state.pdf.numPages }, (_, index) => index + 1);

  return (
    <div ref={setScrollRoot} className="h-full overflow-y-auto overscroll-contain">
      <ol className="flex flex-col gap-[var(--space-sm)] p-[var(--space-sm)]">
        {pageNumbers.map((pageNumber) => (
          <li key={pageNumber}>
            <PdfPage
              pdf={state.pdf}
              pageNumber={pageNumber}
              pageCount={state.pdf.numPages}
              placeholderRatio={state.firstPageRatio}
              scrollRoot={scrollRoot}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

interface PdfPageProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  pageCount: number;
  placeholderRatio: number;
  scrollRoot: HTMLElement | null;
}

function PdfPage({ pdf, pageNumber, pageCount, placeholderRatio, scrollRoot }: PdfPageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isNearView, setIsNearView] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);
  const [isDrawn, setIsDrawn] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !scrollRoot || isNearView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setIsNearView(true);
      },
      { root: scrollRoot, rootMargin: PRERENDER_MARGIN },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [scrollRoot, isNearView]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!isNearView || !frame || !canvas) return;

    let renderTask: RenderTask | null = null;
    let isCancelled = false;

    pdf
      .getPage(pageNumber)
      .then((page) => {
        if (isCancelled) return;
        const base = page.getViewport({ scale: 1 });
        const { pixelScale } = getPdfRenderScale({
          containerWidth: frame.clientWidth,
          pageWidth: base.width,
          devicePixelRatio: window.devicePixelRatio,
        });
        const viewport = page.getViewport({ scale: pixelScale });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        setRatio(base.height / base.width);

        renderTask = page.render({ canvas, viewport });
        return renderTask.promise;
      })
      .then(() => {
        if (!isCancelled) setIsDrawn(true);
      })
      .catch((error: unknown) => {
        // Unmounting or closing the dialog cancels the render; that isn't a failure.
        if (isCancelled || (error instanceof Error && error.name === 'RenderingCancelledException')) return;
        setHasFailed(true);
      });

    return () => {
      isCancelled = true;
      renderTask?.cancel();
    };
  }, [isNearView, pdf, pageNumber]);

  // Until its own size is known, a page borrows the first page's proportions.
  const aspectRatio = `1 / ${ratio ?? placeholderRatio}`;

  return (
    <div
      ref={frameRef}
      style={{ aspectRatio }}
      className="relative w-full overflow-hidden rounded-sm bg-[var(--color-paper)] ring-1 ring-border"
    >
      {!isDrawn && !hasFailed && <Skeleton className="absolute inset-0 rounded-none" aria-hidden="true" />}
      {hasFailed ? (
        <p className="flex h-full items-center justify-center text-[length:var(--text-xs)] text-muted-foreground">
          {pageNumber}쪽을 그리지 못했습니다.
        </p>
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${pageCount}쪽 중 ${pageNumber}쪽`}
          className="block h-full w-full"
        />
      )}
    </div>
  );
}

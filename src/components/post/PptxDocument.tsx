'use client';

import { PptxViewer, RECOMMENDED_ZIP_LIMITS } from '@aiden0z/pptx-renderer';
import { useEffect, useRef, useState } from 'react';

import { Skeleton } from '~/components/ui/skeleton';
import { PREVIEW_FALLBACK_ERROR_MESSAGE } from '~/lib/pdf-preview';

type DocumentState = { status: 'loading' } | { status: 'ready' } | { status: 'error' };

interface PptxDocumentProps {
  /** Same-origin media URL; fetched with the viewer's cookies so RLS applies. */
  url: string;
  downloadUrl: string;
}

/**
 * Lays out a .pptx deck as HTML/SVG slides with pptx-renderer. Slides are
 * parsed and mounted only as they near the viewport. The file is untrusted
 * input, so ZIP parsing is size-limited, external media links are never
 * fetched, and the EMF→PDF fallback (blob: workers the CSP doesn't allow) is
 * off — those few images degrade instead. Loaded only through `next/dynamic`.
 */
export default function PptxDocument({ url, downloadUrl }: PptxDocumentProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<DocumentState>({ status: 'loading' });

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    const deck = deckRef.current;
    if (!scrollContainer || !deck) return;

    const controller = new AbortController();
    let viewer: PptxViewer | null = null;

    async function open(container: HTMLElement, scroller: HTMLElement): Promise<void> {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`media responded ${response.status}`);

      const opened = await PptxViewer.open(await response.arrayBuffer(), container, {
        signal: controller.signal,
        scrollContainer: scroller,
        zipLimits: RECOMMENDED_ZIP_LIMITS,
        lazySlides: true,
        lazyMedia: true,
        listOptions: { windowed: true, initialSlides: 2, batchSize: 4 },
        externalMedia: 'block',
        pdfjs: false,
      });
      if (controller.signal.aborted) {
        opened.destroy();
        return;
      }
      viewer = opened;
      setState({ status: 'ready' });
    }

    open(deck, scrollContainer).catch(() => {
      if (!controller.signal.aborted) setState({ status: 'error' });
    });

    return () => {
      controller.abort();
      viewer?.destroy();
    };
  }, [url]);

  return (
    <div ref={scrollRef} className="relative h-full overflow-y-auto overscroll-contain">
      {state.status === 'loading' && (
        <div role="status" className="absolute inset-x-0 top-0 p-[var(--space-sm)]">
          <Skeleton className="aspect-video w-full" />
          <span className="sr-only">슬라이드를 불러오는 중…</span>
        </div>
      )}
      {state.status === 'error' && (
        <div role="alert" className="flex flex-col items-center gap-[var(--space-2xs)] p-[var(--space-lg)] text-center">
          <p className="text-[length:var(--text-sm)] text-muted-foreground">{PREVIEW_FALLBACK_ERROR_MESSAGE}</p>
          <a
            href={downloadUrl}
            className="text-[length:var(--text-sm)] text-[var(--color-accent)] underline underline-offset-4"
          >
            파일 내려받기
          </a>
        </div>
      )}
      {/* Padding sits outside the deck: the renderer fits slides to the deck's
          clientWidth, which would count its own padding. It owns the deck's
          children, so React never renders into it. */}
      <div hidden={state.status === 'error'} className="p-[var(--space-sm)]">
        <div ref={deckRef} />
      </div>
    </div>
  );
}

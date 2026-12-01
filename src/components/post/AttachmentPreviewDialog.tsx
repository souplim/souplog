'use client';

import { Download, Eye } from 'lucide-react';
import dynamic from 'next/dynamic';

import { Button } from '~/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Skeleton } from '~/components/ui/skeleton';
import type { AttachmentPreviewKind } from '~/lib/attachments';

/**
 * Each renderer loads only once a reader opens a preview — pdf.js (~140KB
 * gzipped plus its worker) or pptx-renderer with ECharts. The skeletons keep
 * the document's usual shape (A4 page, 16:9 slide) so nothing jumps.
 */
const PdfDocument = dynamic(() => import('./PdfDocument'), {
  ssr: false,
  loading: () => (
    <div className="p-[var(--space-sm)]">
      <Skeleton className="aspect-[1/1.414] w-full" aria-hidden="true" />
    </div>
  ),
});

const PptxDocument = dynamic(() => import('./PptxDocument'), {
  ssr: false,
  loading: () => (
    <div className="p-[var(--space-sm)]">
      <Skeleton className="aspect-video w-full" aria-hidden="true" />
    </div>
  ),
});

/**
 * Pages read best at the reading width; landscape slides get the page width.
 * Literal class names so Tailwind sees them.
 */
const PREVIEW_LAYOUT: Readonly<Record<AttachmentPreviewKind, { widthClass: string; description: string }>> = {
  pdf: { widthClass: 'sm:max-w-[var(--content-width)]', description: '첨부한 PDF의 쪽을 차례로 보여 줍니다.' },
  pptx: {
    widthClass: 'sm:max-w-[var(--page-width)]',
    description: '첨부한 발표 자료의 슬라이드를 차례로 보여 줍니다.',
  },
};

interface AttachmentPreviewDialogProps {
  kind: AttachmentPreviewKind;
  name: string;
  previewUrl: string;
  downloadUrl: string;
}

/** An eye button beside a previewable attachment that opens it in a dialog. */
export function AttachmentPreviewDialog({ kind, name, previewUrl, downloadUrl }: AttachmentPreviewDialogProps) {
  const layout = PREVIEW_LAYOUT[kind];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`${name} 미리 보기`}
          title="미리 보기"
          className="text-muted-foreground hover:text-foreground"
        >
          <Eye />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton
        className={`flex h-[var(--viewer-height)] flex-col gap-0 overflow-hidden p-0 shadow-[var(--shadow-raised)] ${layout.widthClass}`}
      >
        <header className="flex min-w-0 items-center gap-[var(--space-2xs)] border-b py-[var(--space-2xs)] pr-[var(--space-xl)] pl-[var(--space-sm)]">
          <DialogTitle className="min-w-0 flex-1 truncate text-[length:var(--text-sm)] leading-[var(--leading-tight)] font-[number:var(--weight-strong)]">
            {name}
          </DialogTitle>
          <DialogDescription className="sr-only">{layout.description}</DialogDescription>
          <Button variant="ghost" size="icon-sm" asChild>
            <a href={downloadUrl} aria-label={`${name} 내려받기`} title="내려받기">
              <Download />
            </a>
          </Button>
        </header>
        <div className="min-h-0 flex-1 bg-muted">
          {kind === 'pdf' ? (
            <PdfDocument url={previewUrl} downloadUrl={downloadUrl} />
          ) : (
            <PptxDocument url={previewUrl} downloadUrl={downloadUrl} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

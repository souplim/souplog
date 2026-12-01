'use client';

import { Download, Eye } from 'lucide-react';
import dynamic from 'next/dynamic';

import { Button } from '~/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { Skeleton } from '~/components/ui/skeleton';

/**
 * pdf.js (~150KB gzipped plus its worker) loads only once a reader opens a
 * preview. The skeleton keeps an A4 page's shape so nothing jumps when it lands.
 */
const PdfDocument = dynamic(() => import('./PdfDocument'), {
  ssr: false,
  loading: () => (
    <div className="p-[var(--space-sm)]">
      <Skeleton className="aspect-[1/1.414] w-full" aria-hidden="true" />
    </div>
  ),
});

interface PdfPreviewDialogProps {
  name: string;
  previewUrl: string;
  downloadUrl: string;
}

/** An eye button beside a PDF attachment that opens its pages in a dialog. */
export function PdfPreviewDialog({ name, previewUrl, downloadUrl }: PdfPreviewDialogProps) {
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
        className="flex h-[var(--viewer-height)] flex-col gap-0 overflow-hidden p-0 shadow-[var(--shadow-raised)] sm:max-w-[var(--content-width)]"
      >
        <header className="flex min-w-0 items-center gap-[var(--space-2xs)] border-b py-[var(--space-2xs)] pr-[var(--space-xl)] pl-[var(--space-sm)]">
          <DialogTitle className="min-w-0 flex-1 truncate text-[length:var(--text-sm)] leading-[var(--leading-tight)] font-[number:var(--weight-strong)]">
            {name}
          </DialogTitle>
          <DialogDescription className="sr-only">첨부한 PDF의 쪽을 차례로 보여 줍니다.</DialogDescription>
          <Button variant="ghost" size="icon-sm" asChild>
            <a href={downloadUrl} aria-label={`${name} 내려받기`} title="내려받기">
              <Download />
            </a>
          </Button>
        </header>
        <div className="min-h-0 flex-1 bg-muted">
          <PdfDocument url={previewUrl} downloadUrl={downloadUrl} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

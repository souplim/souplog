import type { ReactNode } from 'react';
import { cn } from 'cn';

interface PageHeadingProps {
  children: ReactNode;
}

interface PageEyebrowProps extends PageHeadingProps {
  /** `h1` when the page has no visible title of its own and the label names the page (the feed, a menu page). */
  as?: 'p' | 'h1';
  /** Overrides the bottom margin when the label shares a row with other controls. */
  className?: string;
}

/** The small accent label above a page title ("About", a menu name, a book's status). */
export function PageEyebrow({ children, as: Tag = 'p', className }: PageEyebrowProps) {
  return (
    <Tag className={cn('mb-[var(--space-2xs)] text-xs font-semibold text-accent-foreground', className)}>
      {children}
    </Tag>
  );
}

interface PageTitleProps extends PageHeadingProps {
  /**
   * `headline` for the title of one item — a post, a book — which runs long and wraps;
   * `display` for short page names (the bookshelf, papers, stats).
   */
  size?: 'display' | 'headline';
}

const TITLE_SIZE = {
  display: 'text-[length:var(--text-display)]',
  headline: 'text-[length:var(--text-headline)] leading-[var(--leading-tight)]',
} as const;

/** The headline of a public page — posts, About, the bookshelf, a book. */
export function PageTitle({ children, size = 'display' }: PageTitleProps) {
  return (
    // break-keep: Korean otherwise wraps mid-word; wrap-break-word keeps a long unspaced title from overflowing.
    <h1
      className={cn(
        'font-heading tracking-[var(--tracking-display)] text-balance break-keep wrap-break-word',
        TITLE_SIZE[size],
      )}
    >
      {children}
    </h1>
  );
}

interface AdminPageTitleProps extends PageHeadingProps {
  /** Overrides the bottom margin when the title shares a row with controls. */
  className?: string;
}

/** Admin pages are tools, not reading — their title sits a step below the public display size. */
export function AdminPageTitle({ children, className }: AdminPageTitleProps) {
  return (
    <h1 className={cn('mb-[var(--space-lg)] font-heading text-[length:var(--text-title)]', className)}>{children}</h1>
  );
}

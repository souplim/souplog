'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { readShelfScroll, saveShelfScroll } from '~/lib/shelf-scroll';

interface ShelfRowProps {
  /** Unique within the page, and different for each year's shelf. */
  shelfId: string;
  className: string;
  children: ReactNode;
}

/** The sideways scroller of a shelf. Coming back from a book finds it where it was left. */
export function ShelfRow({ shelfId, className, children }: ShelfRowProps) {
  const rowRef = useRef<HTMLUListElement>(null);

  // Before paint, so the shelf never flashes its first books.
  useLayoutEffect(() => {
    const saved = readShelfScroll(shelfId);
    if (saved !== null && rowRef.current) rowRef.current.scrollLeft = saved;
  }, [shelfId]);

  return (
    <ul
      ref={rowRef}
      className={className}
      onScroll={(event) => saveShelfScroll(shelfId, event.currentTarget.scrollLeft)}
    >
      {children}
    </ul>
  );
}

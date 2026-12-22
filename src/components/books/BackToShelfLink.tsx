'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { isPreviousPage } from '~/lib/shelf-scroll';

const SHELF_PATH = '/books';

interface BackToShelfLinkProps {
  className?: string;
  children: ReactNode;
}

/**
 * Goes Back when the reader came from the shelf, so its year and scroll positions
 * survive; otherwise it is a plain link. `onNavigate` skips new-tab clicks.
 */
export function BackToShelfLink({ className, children }: BackToShelfLinkProps) {
  const router = useRouter();

  return (
    <Link
      href={SHELF_PATH}
      className={className}
      onNavigate={(event) => {
        if (!isPreviousPage(SHELF_PATH)) return;
        event.preventDefault();
        router.back();
      }}
    >
      {children}
    </Link>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createBookAction, type AddedBook, type BookFormState } from '~/lib/actions/books';
import { BookForm } from './BookForm';

/** The form for adding books. After "저장하고 계속 추가" it starts over from the search, naming the book just added. */
export function NewBookForm() {
  const [added, setAdded] = useState<AddedBook | null>(null);

  async function addBook(prevState: BookFormState | undefined, formData: FormData): Promise<BookFormState> {
    const result = await createBookAction(prevState, formData);
    if (result.added) setAdded(result.added);
    return result;
  }

  return (
    <>
      {/* Always mounted, so screen readers announce the text when it arrives. */}
      <div role="status">
        {added && (
          <p className="mb-[var(--space-sm)] text-sm text-muted-foreground">
            <Link
              href={`/books/${added.id}`}
              className="font-semibold text-foreground underline underline-offset-4 hover:text-accent-foreground"
            >
              {added.title}
            </Link>{' '}
            책을 추가했어요.
          </p>
        )}
      </div>
      {/* A new key per added book gives the next one an empty form. */}
      <BookForm key={added?.id ?? 'first'} book={null} action={addBook} />
    </>
  );
}

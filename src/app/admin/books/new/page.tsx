import type { Metadata } from 'next';
import { NewBookForm } from '~/components/books/NewBookForm';
import { PageColumn } from '~/components/page/PageColumn';
import { AdminPageTitle } from '~/components/page/PageHeading';

export const metadata: Metadata = { title: '책 추가' };

export default function NewBookPage() {
  return (
    <PageColumn className="py-[var(--space-lg)]">
      <AdminPageTitle>책 추가</AdminPageTitle>
      <NewBookForm />
    </PageColumn>
  );
}

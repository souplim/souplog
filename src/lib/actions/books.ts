'use server';

import { revalidatePath } from 'next/cache';
import { redirect, RedirectType } from 'next/navigation';
import { requireUser } from '~/lib/auth';
import { isBookOfYearRank } from '~/lib/book-of-year';
import type { BookSearchResult } from '~/lib/book-search';
import { applyStatusChange, BOOK_STATUSES, todayInSeoul, type BookStatus } from '~/lib/book-shelf';
import {
  createBook,
  deleteBook,
  getBookById,
  setBookOfYear,
  updateBook,
  updateBookProgress,
  type BookInput,
} from '~/lib/books';
import { uploadPostImage } from '~/lib/image-upload';
import { parsePostImageJson, type PostImage } from '~/lib/images';
import { searchKakaoBooks } from '~/lib/external/kakao-books';
import { downloadCover } from '~/lib/external/remote-cover';
import { bookSchema } from '~/lib/validation';

export interface AddedBook {
  id: string;
  title: string;
}

export interface BookFormState {
  error?: string;
  /** Set when a book was added and the form stays open for the next one. */
  added?: AddedBook;
}

const SHELF_PATH = '/books';

function bookPath(id: string): string {
  return `${SHELF_PATH}/${id}`;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/**
 * A file picked from disk wins, then a cover picked from search results
 * (`coverUrl`), then whatever the form kept — empty `keptCover` means removed.
 */
async function resolveCover(formData: FormData): Promise<PostImage | null> {
  const file = formData.get('cover');
  if (file instanceof File && file.size > 0) return uploadPostImage(file);

  const coverUrl = formData.get('coverUrl');
  if (typeof coverUrl === 'string' && coverUrl.length > 0) return uploadPostImage(await downloadCover(coverUrl));

  return parsePostImageJson(formData.get('keptCover'));
}

/** Fields the form didn't render come back as `null`; the schema reads those as empty. */
function field(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === 'string' ? value : undefined;
}

async function parseBookForm(formData: FormData): Promise<{ input: BookInput } | { error: string }> {
  const parsed = bookSchema.safeParse({
    title: field(formData, 'title'),
    author: field(formData, 'author'),
    publisher: field(formData, 'publisher'),
    isbn: field(formData, 'isbn'),
    status: field(formData, 'status'),
    totalPages: field(formData, 'totalPages'),
    startedAt: field(formData, 'startedAt'),
    finishedAt: field(formData, 'finishedAt'),
    rating: field(formData, 'rating'),
    note: field(formData, 'note'),
    isPublic: formData.get('isPublic') === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력을 확인하세요.' };
  }

  try {
    return { input: { ...parsed.data, cover: await resolveCover(formData) } };
  } catch (error: unknown) {
    return { error: getErrorMessage(error, '표지를 처리하지 못했습니다.') };
  }
}

export async function createBookAction(
  _prevState: BookFormState | undefined,
  formData: FormData,
): Promise<BookFormState> {
  await requireUser();

  const result = await parseBookForm(formData);
  if ('error' in result) return result;

  let id: string;
  try {
    id = (await createBook(result.input)).id;
  } catch (error: unknown) {
    return { error: getErrorMessage(error, '책을 추가하지 못했습니다.') };
  }

  revalidatePath(SHELF_PATH);
  if (formData.get('addAnother') === 'on') return { added: { id, title: result.input.title } };

  // Replaces the form's history entry, so Back leads to the shelf instead of the already saved form.
  redirect(bookPath(id), RedirectType.replace);
}

export async function updateBookAction(
  bookId: string,
  _prevState: BookFormState | undefined,
  formData: FormData,
): Promise<BookFormState> {
  await requireUser();

  const result = await parseBookForm(formData);
  if ('error' in result) return result;

  try {
    await updateBook(bookId, result.input);
  } catch (error: unknown) {
    return { error: getErrorMessage(error, '책을 수정하지 못했습니다.') };
  }

  revalidatePath(SHELF_PATH);
  revalidatePath(bookPath(bookId));
  redirect(bookPath(bookId));
}

/** The one-tap "읽기 시작" / "다 읽음" buttons on the book page. */
export async function changeBookStatusAction(bookId: string, next: BookStatus): Promise<void> {
  await requireUser();
  if (!BOOK_STATUSES.includes(next)) throw new Error('알 수 없는 상태입니다.');

  const book = await getBookById(bookId);
  if (!book) throw new Error('책을 찾을 수 없습니다.');

  const { status, started_at, finished_at } = applyStatusChange(book, next, todayInSeoul());
  await updateBookProgress(bookId, { status, started_at, finished_at });

  revalidatePath(SHELF_PATH);
  revalidatePath(bookPath(bookId));
}

export interface BookOfYearState {
  error?: string;
}

/** The 올해의 책 picker on a finished book's page; `null` takes the book off the list. */
export async function setBookOfYearAction(bookId: string, rank: number | null): Promise<BookOfYearState> {
  await requireUser();
  if (rank !== null && !isBookOfYearRank(rank)) return { error: '순위는 1위부터 3위까지입니다.' };

  try {
    await setBookOfYear(bookId, rank);
  } catch (error: unknown) {
    return { error: getErrorMessage(error, '올해의 책을 저장하지 못했습니다.') };
  }

  revalidatePath(SHELF_PATH);
  revalidatePath(bookPath(bookId));
  return {};
}

const MAX_SEARCH_QUERY_LENGTH = 100;

export type BookSearchState = { results: BookSearchResult[] } | { error: string };

/** Owner-only: the search box in the book form. */
export async function searchBooksAction(query: string): Promise<BookSearchState> {
  await requireUser();

  const trimmed = query.trim();
  if (trimmed.length === 0) return { error: '검색어를 입력하세요.' };
  if (trimmed.length > MAX_SEARCH_QUERY_LENGTH) return { error: '검색어가 너무 깁니다.' };

  try {
    return { results: await searchKakaoBooks(trimmed) };
  } catch (error: unknown) {
    return { error: getErrorMessage(error, '책을 검색하지 못했습니다.') };
  }
}

export async function deleteBookAction(bookId: string): Promise<void> {
  await requireUser();
  await deleteBook(bookId);
  revalidatePath(SHELF_PATH);
  redirect(SHELF_PATH);
}

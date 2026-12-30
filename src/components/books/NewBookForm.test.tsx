import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBookAction } from '~/lib/actions/books';
import { NewBookForm } from './NewBookForm';

vi.mock('~/lib/actions/books', () => ({ createBookAction: vi.fn(), searchBooksAction: vi.fn() }));

const createBook = vi.mocked(createBookAction);

async function typeTitle(title: string) {
  await userEvent.click(screen.getByRole('button', { name: '직접 입력하기' }));
  await userEvent.type(screen.getByLabelText('제목'), title);
}

function submittedForm(): FormData {
  return createBook.mock.calls[0][1];
}

describe('NewBookForm', () => {
  beforeEach(() => {
    createBook.mockReset().mockResolvedValue({});
  });

  it('starts over with an empty form after saving to add another', async () => {
    createBook.mockResolvedValue({ added: { id: 'book-1', title: '소년이 온다' } });
    render(<NewBookForm />);
    await typeTitle('소년이 온다');

    await userEvent.click(screen.getByRole('button', { name: '저장하고 계속 추가' }));

    const link = await screen.findByRole('link', { name: '소년이 온다' });
    expect(link.getAttribute('href')).toBe('/books/book-1');
    expect(submittedForm().get('addAnother')).toBe('on');
    await userEvent.click(screen.getByRole('button', { name: '직접 입력하기' }));
    expect(screen.getByLabelText('제목')).toHaveProperty('value', '');
  });

  it('keeps what was typed when saving fails', async () => {
    createBook.mockResolvedValue({ error: '책을 추가하지 못했습니다.' });
    render(<NewBookForm />);
    await typeTitle('흰');

    await userEvent.click(screen.getByRole('button', { name: '저장하고 계속 추가' }));

    await screen.findByText('책을 추가하지 못했습니다.');
    expect(screen.getByLabelText('제목')).toHaveProperty('value', '흰');
  });

  it('does not save without a title', async () => {
    render(<NewBookForm />);
    await userEvent.click(screen.getByRole('button', { name: '직접 입력하기' }));

    await userEvent.click(screen.getByRole('button', { name: '저장하고 계속 추가' }));

    expect(createBook).not.toHaveBeenCalled();
  });

  it('saves the ordinary way on Enter', async () => {
    render(<NewBookForm />);
    await typeTitle('흰{Enter}');

    expect(createBook).toHaveBeenCalledOnce();
    expect(submittedForm().get('addAnother')).toBeNull();
  });
});

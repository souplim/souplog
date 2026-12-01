import { describe, expect, it } from 'vitest';
import { getPdfPreviewErrorMessage, getPdfRenderScale } from './pdf-preview';

describe('getPdfRenderScale', () => {
  it('fits the page to the container width at the screen pixel density', () => {
    expect(getPdfRenderScale({ containerWidth: 600, pageWidth: 600, devicePixelRatio: 2 })).toEqual({
      cssScale: 1,
      pixelScale: 2,
    });
  });

  it('caps the pixel density so a huge page cannot exhaust canvas memory', () => {
    expect(getPdfRenderScale({ containerWidth: 600, pageWidth: 300, devicePixelRatio: 4 }).pixelScale).toBe(6);
  });

  it('falls back to a density of 1 when the browser reports none', () => {
    expect(getPdfRenderScale({ containerWidth: 300, pageWidth: 600, devicePixelRatio: 0 })).toEqual({
      cssScale: 0.5,
      pixelScale: 0.5,
    });
  });
});

describe('getPdfPreviewErrorMessage', () => {
  it('tells the reader a password-protected file cannot be previewed', () => {
    expect(getPdfPreviewErrorMessage({ name: 'PasswordException' })).toBe(
      '암호가 걸린 PDF는 미리 볼 수 없습니다. 파일을 내려받아 열어 주세요.',
    );
  });

  it('calls a broken file broken', () => {
    expect(getPdfPreviewErrorMessage({ name: 'InvalidPDFException' })).toBe(
      'PDF 파일을 읽을 수 없습니다. 파일을 내려받아 열어 주세요.',
    );
  });

  it('falls back to a general message without leaking the error text', () => {
    const message = getPdfPreviewErrorMessage(new Error('Unexpected server response (500)'));
    expect(message).toBe('미리 보기를 불러오지 못했습니다. 파일을 내려받아 열어 주세요.');
    expect(getPdfPreviewErrorMessage('oops')).toBe(message);
  });
});

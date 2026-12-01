import { describe, expect, it } from 'vitest';
import { buildCsp, PDF_WORKER_CSP } from './csp';

function directive(policy: string, name: string): string | undefined {
  return policy
    .split('; ')
    .find((entry) => entry.startsWith(`${name} `))
    ?.slice(name.length + 1);
}

describe('buildCsp', () => {
  it('lets the page start the pdf.js worker from its own origin only', () => {
    expect(directive(buildCsp('abc'), 'worker-src')).toBe(`'self'`);
  });

  it('keeps frames and plugins closed — PDFs are drawn on canvas, not embedded', () => {
    const policy = buildCsp('abc');
    expect(directive(policy, 'frame-src')).toBe(`'none'`);
    expect(directive(policy, 'object-src')).toBe(`'none'`);
  });

  it('does not allow wasm on the page itself', () => {
    expect(buildCsp('abc')).not.toContain('wasm-unsafe-eval');
  });
});

describe('PDF_WORKER_CSP', () => {
  it('allows the worker to compile its image decoders but not to eval', () => {
    const scriptSrc = directive(PDF_WORKER_CSP, 'script-src');
    expect(scriptSrc).toContain(`'wasm-unsafe-eval'`);
    expect(scriptSrc).not.toContain(`'unsafe-eval'`);
  });

  it('only reaches its own origin', () => {
    expect(directive(PDF_WORKER_CSP, 'default-src')).toBe(`'self'`);
  });
});

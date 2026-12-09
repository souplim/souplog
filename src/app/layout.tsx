import type { Metadata } from 'next';
import { Moirai_One } from 'next/font/google';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { ThemeProvider } from '~/components/theme/ThemeProvider';
import { Header } from '~/components/header/Header';
import { Footer } from '~/components/header/Footer';
import { getSiteTitle } from '~/lib/site';
// Pretendard split by unicode-range into ~90 small files: a page downloads only
// the subsets its own text uses, instead of preloading every Hangul glyph in
// two weights (~1.5MB) up front. One variable file covers both weights we use.
// Served from /_next/static/media, so `font-src 'self'` still holds.
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';

// The header's site title only. Google serves Moirai One's Hangul as
// unicode-range slices, so the browser fetches just the glyphs the title uses;
// preload is off because next/font can only preload the Latin subset.
// Self-hosted under /_next/static/media, so `font-src 'self'` still holds.
const brandFont = Moirai_One({
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-brand-face',
});

export async function generateMetadata(): Promise<Metadata> {
  const siteTitle = await getSiteTitle();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: {
      default: siteTitle,
      template: `%s · ${siteTitle}`,
    },
    description: `개인 블로그 ${siteTitle}.`,
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html lang="ko" className={brandFont.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider nonce={nonce}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { Moirai_One, Noto_Sans_KR, Roboto } from 'next/font/google';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { ThemeProvider } from '~/components/theme/ThemeProvider';
import { Header } from '~/components/header/Header';
import { Footer } from '~/components/header/Footer';
import { VisitorTracker } from '~/components/analytics/VisitorTracker';
import { getSiteTitle } from '~/lib/site';
import './globals.css';

// Body and UI text: Roboto for Latin, Noto Sans KR for Hangul (see --font-body).
// Both are variable fonts, so one file per unicode-range slice covers every
// weight. Google serves Noto Sans KR's Hangul as ~100 unicode-range slices, so
// a page downloads only the glyphs its text uses; preload is off because
// next/font can only preload the Latin subset, and Roboto's Latin preload alone
// is not worth a render-blocking hint. Self-hosted under /_next/static/media,
// so `font-src 'self'` still holds.
const latinFont = Roboto({
  display: 'swap',
  preload: false,
  variable: '--font-latin-face',
});

const hangulFont = Noto_Sans_KR({
  display: 'swap',
  preload: false,
  variable: '--font-hangul-face',
});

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
    <html
      lang="ko"
      className={`${latinFont.variable} ${hangulFont.variable} ${brandFont.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider nonce={nonce}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <VisitorTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}

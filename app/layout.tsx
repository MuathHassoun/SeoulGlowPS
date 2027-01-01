// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import StoreProvider from '@/store/StoreProvider';
import WishlistSync from '@/store/WishlistSync';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AccountMobileNav from '@/components/profile/AccountMobileNav';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const description = 'SeoulGlow e-commerce store';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'SeoulGlow',
    template: '%s | SeoulGlow', // a page titled "Cart" becomes "Cart | SeoulGlow"
  },
  description,
  applicationName: 'SeoulGlow',
  icons: { icon: '/SeoulGlow_icon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'SeoulGlow',
    title: 'SeoulGlow',
    description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover', // enables safe-area insets on notched phones
  themeColor: '#ffffff', // change to your background color
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh w-full flex-col overflow-x-clip bg-background text-text antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg"
        >
          Skip to content
        </a>

        <Suspense fallback={<div className="min-h-dvh" aria-busy="true" />}>
          <StoreProvider>
            <Suspense fallback={null}>
              <WishlistSync />
            </Suspense>

            {/* Reserves space while loading. Match your real header height. */}
            <Suspense fallback={<div className="h-29 sm:h-30 xl:h-20" />}>
              <Header />
            </Suspense>

            <main id="main-content" tabIndex={-1} className="w-full min-w-0 flex-1 outline-none">
              <Suspense fallback={<div className="min-h-[60dvh]" aria-busy="true" />}>
                {children}
              </Suspense>
            </main>

            <Suspense fallback={null}>
              <AccountMobileNav />
            </Suspense>

            <Suspense fallback={null}>
              <Footer />
            </Suspense>
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}

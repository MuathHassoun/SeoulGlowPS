// app/layout.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import StoreProvider from '@/store/StoreProvider';
import WishlistSync from '@/store/WishlistSync';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AccountMobileNav from '@/components/profile/AccountMobileNav';

export const metadata: Metadata = {
  title: 'SeoulGlow',
  description: 'SeoulGlow e-commerce store',
  icons: {
    icon: '/SeoulGlow_icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen max-w-full mx-auto flex flex-col bg-background text-text">
        <Suspense fallback={null}>
          <StoreProvider>
            <WishlistSync />
            <Header />
            <main className="flex-1">{children}</main>
            <AccountMobileNav />
            <Footer />
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}

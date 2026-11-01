import type { Metadata } from 'next';
import './globals.css';

import type { Viewport } from 'next';

import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';

export const metadata: Metadata = {
  title: 'Topcasts',
  description: 'A podcast episode discovery platform',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

// The document only: the chrome is in SiteShell, which the cached tree
// ((site)/layout.tsx), its personalized mirror (personalized/layout.tsx) and
// the dynamic routes each render with their own user.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className={'min-h-screen bg-background font-sans antialiased'}>
        {children}
      </body>
    </html>
  );
}

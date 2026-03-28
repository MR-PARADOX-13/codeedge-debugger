// DebugIQ — Root Layout — App shell with fonts, metadata, and providers
import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, IBM_Plex_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { ToastProvider } from '@/components/ToastProvider';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DebugIQ — Smart Debugging for Students',
  description:
    'Paste buggy code → get a plain-English explanation of why it broke → learn the fix → never make the same mistake again. The Duolingo of debugging.',
  keywords: [
    'debugging',
    'code errors',
    'programming help',
    'student tool',
    'learn to code',
    'Python errors',
    'Java errors',
    'C programming',
  ],
  authors: [{ name: 'DebugIQ' }],
  creator: 'DebugIQ',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://debugiq.app',
    siteName: 'DebugIQ',
    title: 'DebugIQ — Smart Debugging for Students',
    description:
      'Stop Googling your errors. Understand them. The AI-powered debugging assistant that teaches you why your code broke.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DebugIQ — Smart Debugging for Students',
    description:
      'Stop Googling your errors. Understand them. The AI-powered debugging assistant that teaches you why your code broke.',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#080C14',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}>
      <body className="font-mono antialiased bg-bg-base text-text-primary">
        <ToastProvider>
          {children}
        </ToastProvider>
        <Analytics />
      </body>
    </html>
  );
}

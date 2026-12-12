import type { Metadata, Viewport } from 'next';
import './globals.css';
import { PwaRegistrar } from '@/components/PwaInstallManager';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MEHMOZ Homemade Food & Takeaway | 130-F1 LDA Avenue One, Lahore',
    template: '%s | MEHMOZ',
  },
  description:
    'Fresh, hygienic, homemade-style food from MEHMOZ at 130-F1, LDA Avenue One, Lahore. Place takeaway or 30-minute delivery orders online or via WhatsApp.',
  applicationName: 'MEHMOZ',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MEHMOZ',
  },
  openGraph: {
    title: 'MEHMOZ Homemade Food & Takeaway',
    description:
      'Make Everyone Hungry, Make Others Zoom. Order fresh homemade-style food from 130-F1 LDA Avenue One, Lahore with 30-minute estimated delivery.',
    type: 'website',
    images: ['/assets/mehmoz-logo.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#EF7A1B',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Barlow+Condensed:wght@700;800&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Playfair+Display:ital,wght@1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-ink antialiased selection:bg-brand selection:text-white">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}

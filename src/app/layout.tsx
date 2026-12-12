import type { Metadata, Viewport } from 'next';
import { Archivo_Black, Noto_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { PwaRegistrar } from '@/components/PwaInstallManager';

const displayFont = Archivo_Black({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const sansFont = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const urduFont = Noto_Sans_Arabic({
  weight: ['400', '500', '600', '700'],
  subsets: ['arabic'],
  variable: '--font-urdu',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MEHMOZ Homemade Food & Takeaway | Order Online (30-Min Delivery)',
    template: '%s | MEHMOZ',
  },
  description:
    'Fresh, hygienic, homemade-style food from MEHMOZ in LDA Avenue One, Lahore. Place takeaway or 30-minute delivery orders online or via WhatsApp.',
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
      'Make Everyone Hungry, Make Others Zoom. Order fresh homemade-style food in Lahore with 30-minute estimated delivery.',
    type: 'website',
    images: ['/assets/mehmoz-logo.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#111111',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${displayFont.variable} ${sansFont.variable} ${urduFont.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-paper font-sans text-ink antialiased selection:bg-ink selection:text-white">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}

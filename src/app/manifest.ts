import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MEHMOZ Homemade Food & Takeaway',
    short_name: 'MEHMOZ',
    description:
      'Fresh, hygienic, homemade-style food for families in LDA Avenue One, Lahore. Order takeaway or 30-minute delivery.',
    start_url: '/',
    display: 'standalone',
    background_color: '#141312',
    theme_color: '#EF7A1B',
    orientation: 'portrait-primary',
    categories: ['food', 'shopping'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}

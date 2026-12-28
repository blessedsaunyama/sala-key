import type { MetadataRoute } from 'next';

import { SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — ${SITE_TAGLINE}`,
    short_name: SITE_NAME,
    description: 'Encrypt, hash, encode and analyze text with modern and classical cryptography.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f6f6fa',
    theme_color: '#5b3df5',
    categories: ['utilities', 'security', 'education'],
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
    shortcuts: [
      { name: 'Cipher', url: '/' },
      { name: 'Frequency Analysis', url: '/analysis' },
      { name: 'Learn', url: '/learn' },
    ],
  };
}

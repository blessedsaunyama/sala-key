import type { Metadata } from 'next';
import { ArrowRight, BarChart3, BookOpen, ShieldCheck } from 'lucide-react';

import CipherForm from '@/components/CipherForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DEVELOPER_NAME, GITHUB_URL, SITE_NAME, SITE_URL, SITE_TAGLINE } from '@/lib/site';

export const metadata: Metadata = {
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  alternates: { canonical: SITE_URL },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: SITE_URL,
  description:
    'Encrypt and decrypt with AES-256-GCM, AES-CBC, Vigenère and Caesar; compute SHA-2, SHA-3 and HMAC digests; encode Base64/Hex; and explore frequency analysis, Index of Coincidence and Kasiski examination.',
  applicationCategory: 'SecurityApplication',
  operatingSystem: 'Any (web browser)',
  isAccessibleForFree: true,
  author: {
    '@type': 'Person',
    name: DEVELOPER_NAME,
    url: 'https://saunyamabt.dev',
  },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'AES-256-GCM authenticated encryption (SKG1 envelope)',
    'OpenSSL / CryptoJS AES-CBC compatibility',
    'SHA-256, SHA-512, SHA3-256, SHA3-512, HMAC and digest verification',
    'Base64, Base64URL and Hex encode/decode',
    'Frequency analysis, Index of Coincidence and Kasiski examination',
  ],
};

export default function Home() {
  return (
    <main id="main-content" className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center space-y-4">
          <Badge variant="outline" className="gap-1.5 border-primary/25 bg-primary/5 text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Open-source · {SITE_TAGLINE}
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl font-headline">
            SalaKey
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Encrypt, hash, encode and analyze text in one place. Authenticated{' '}
            <strong className="font-medium text-foreground">AES-256-GCM</strong>, real{' '}
            <strong className="font-medium text-foreground">FIPS 202 SHA-3</strong>, keyed{' '}
            <strong className="font-medium text-foreground">HMAC</strong>, and classical ciphers —
            with clear warnings when an algorithm is only for learning.
            <span className="block text-sm mt-2">“Sala” is Finnish for secret.</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <a href="/analysis">
                <BarChart3 className="h-3.5 w-3.5" /> Frequency Analysis
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <a href="/learn">
                <BookOpen className="h-3.5 w-3.5" /> Learn Cryptography
              </a>
            </Button>
            <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                Source on GitHub <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>

        <CipherForm />
      </div>
    </main>
  );
}

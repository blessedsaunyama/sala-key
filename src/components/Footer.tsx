import Link from 'next/link';
import { Github } from 'lucide-react';

import { DEVELOPER_NAME, DEVELOPER_URL, GITHUB_URL, SITE_NAME } from '@/lib/site';

export function Footer() {
  return (
    <footer className="bg-card border-t mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center gap-3 text-center">
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary transition-colors">Cipher</Link>
          <Link href="/analysis" className="hover:text-primary transition-colors">Analysis</Link>
          <Link href="/learn" className="hover:text-primary transition-colors">Learn</Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <Github className="h-3.5 w-3.5" /> GitHub
          </a>
        </nav>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {SITE_NAME} · “Sala” is Finnish for secret · Developed by{' '}
          <Link
            href={DEVELOPER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            {DEVELOPER_NAME}
          </Link>
        </p>
      </div>
    </footer>
  );
}

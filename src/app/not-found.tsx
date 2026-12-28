import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 py-20 flex items-center justify-center">
      <div className="max-w-md text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Compass className="h-7 w-7" />
        </div>
        <p className="font-code text-sm font-semibold uppercase tracking-widest text-primary">404</p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="text-muted-foreground">
          That route does not exist on SalaKey. Head back to the crypto tool or explore the
          frequency analysis workbench.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild className="gap-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" /> Back to SalaKey
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/analysis">Frequency Analysis</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

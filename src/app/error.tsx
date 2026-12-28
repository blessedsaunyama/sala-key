'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('SalaKey route error:', error);
  }, [error]);

  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 py-20 flex items-center justify-center">
      <div className="max-w-md text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Something went wrong</h1>
        <p className="text-muted-foreground">
          An unexpected error interrupted this view. Your input is not stored on the server — try
          again, or reload the page.
        </p>
        {error.digest && (
          <p className="font-code text-xs text-muted-foreground">Reference: {error.digest}</p>
        )}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button onClick={reset} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

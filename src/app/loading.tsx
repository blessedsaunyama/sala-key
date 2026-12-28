import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 py-24 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm">Loading SalaKey…</p>
      </div>
    </main>
  );
}

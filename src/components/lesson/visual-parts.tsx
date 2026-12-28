import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export type VisualTone = 'primary' | 'teal' | 'amber' | 'rose' | 'neutral';

export const TONE_STYLES: Record<VisualTone, string> = {
  primary: 'border-primary/40 bg-primary/10 text-primary',
  teal: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  amber: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  rose: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  neutral: 'border bg-muted/60 text-foreground',
};

export const MONO = 'font-mono text-xs sm:text-sm';

export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('w-full space-y-5', className)}>{children}</div>;
}

export function BadgePill({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: VisualTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md border px-2 py-1 font-mono text-xs font-semibold',
        TONE_STYLES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Box({
  title,
  sub,
  tone = 'neutral',
  active = false,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  tone?: VisualTone;
  active?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border px-3 py-2.5 text-center shadow-sm sk-transition',
        TONE_STYLES[tone],
        active && 'sk-pulse sk-glow ring-1 ring-primary/30',
        className
      )}
    >
      <div className="text-sm font-semibold leading-snug">{title}</div>
      {sub && <div className="mt-1 text-[11px] opacity-80 leading-snug">{sub}</div>}
    </div>
  );
}

export function FlowArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 24"
      className={cn('h-6 w-12 shrink-0 text-primary', className)}
      aria-hidden="true"
    >
      <line x1="2" y1="12" x2="50" y2="12" stroke="currentColor" strokeWidth="2.5" className="sk-flow" />
      <path d="M46 6 L56 12 L46 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </p>
  );
}

export function CodeRibbon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card px-3 py-2 font-mono text-[11px] sm:text-xs break-all text-foreground',
        className
      )}
    >
      {children}
    </div>
  );
}

export function LetterTile({
  char,
  tone = 'neutral',
  dim = false,
  className,
}: {
  char: string;
  tone?: VisualTone;
  dim?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-md border font-mono text-sm font-bold sk-transition',
        TONE_STYLES[tone],
        dim && 'opacity-40',
        className
      )}
    >
      {char}
    </span>
  );
}

export function Legend({ items }: { items: Array<{ tone: VisualTone; label: string }> }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className={cn('h-2.5 w-2.5 rounded-sm border', TONE_STYLES[item.tone])} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

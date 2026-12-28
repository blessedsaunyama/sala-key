'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Award, RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { LESSONS } from '@/lib/lessons';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'salakey:lesson-progress:v1';

interface ProgressState {
  completed: string[];
  scores: Record<string, number>;
}

interface ProgressContextValue extends ProgressState {
  hydrated: boolean;
  markComplete: (slug: string, score: number) => void;
  reset: () => void;
}

const ProgressContext = createContext<ProgressContextValue>({
  completed: [],
  scores: {},
  hydrated: false,
  markComplete: () => undefined,
  reset: () => undefined,
});

export function LessonProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>({ completed: [], scores: {} });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        const validSlugs = new Set(LESSONS.map((l) => l.slug));
        setState({
          completed: Array.isArray(parsed.completed)
            ? parsed.completed.filter((s): s is string => typeof s === 'string' && validSlugs.has(s))
            : [],
          scores: parsed.scores && typeof parsed.scores === 'object' ? parsed.scores : {},
        });
      }
    } catch {
      // Ignore corrupt or unavailable localStorage.
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((next: ProgressState) => {
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage may be disabled; progress still works for this session.
    }
  }, []);

  const markComplete = useCallback(
    (slug: string, score: number) => {
      setState((prev) => {
        const next: ProgressState = {
          completed: prev.completed.includes(slug) ? prev.completed : [...prev.completed, slug],
          scores: { ...prev.scores, [slug]: Math.max(prev.scores[slug] ?? 0, score) },
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors.
        }
        return next;
      });
    },
    []
  );

  const reset = useCallback(() => persist({ completed: [], scores: {} }), [persist]);

  const value = useMemo<ProgressContextValue>(
    () => ({ ...state, hydrated, markComplete, reset }),
    [state, hydrated, markComplete, reset]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useLessonProgress() {
  return useContext(ProgressContext);
}

export function ProgressSummary({ className }: { className?: string }) {
  const { completed, hydrated, reset } = useLessonProgress();
  const total = LESSONS.length;
  const pct = total ? Math.round((completed.length / total) * 100) : 0;

  return (
    <div className={cn('rounded-xl border bg-card p-5 shadow-sm', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">Your learning progress</p>
            <p className="text-xs text-muted-foreground">
              {hydrated ? `${completed.length} of ${total} lessons mastered (${pct}%)` : 'Loading progress…'}
            </p>
          </div>
        </div>
        {completed.length > 0 && (
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-xs text-muted-foreground">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        )}
      </div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson completion">
        <div className="h-full rounded-full bg-primary sk-transition" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Binary,
  CheckCircle2,
  Clock,
  Fingerprint,
  Hash,
  KeyRound,
  LockKeyhole,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/lesson/status-badge';
import { useLessonProgress } from '@/components/lesson/LessonProgress';
import { LESSON_CATEGORIES, LESSONS, type Lesson, type LessonCategory } from '@/lib/lessons';
import { cn } from '@/lib/utils';

const CATEGORY_ORDER: LessonCategory[] = [
  'authenticated',
  'hash',
  'mac',
  'legacy',
  'classical',
  'encoding',
];

const ICONS: Record<LessonCategory, typeof KeyRound> = {
  authenticated: ShieldCheck,
  hash: Hash,
  mac: Fingerprint,
  legacy: LockKeyhole,
  classical: KeyRound,
  encoding: Binary,
};

const ACCENTS: Record<LessonCategory, string> = {
  authenticated: 'from-primary/20 to-emerald-500/5',
  hash: 'from-violet-500/20 to-primary/5',
  mac: 'from-emerald-500/20 to-teal-500/5',
  legacy: 'from-amber-500/20 to-orange-500/5',
  classical: 'from-indigo-500/20 to-primary/5',
  encoding: 'from-sky-500/20 to-primary/5',
};

function LessonCard({ lesson, index }: { lesson: Lesson; index: number }) {
  const { completed, scores } = useLessonProgress();
  const done = completed.includes(lesson.slug);
  const Icon = ICONS[lesson.category];
  return (
    <article className={cn(
      'group relative flex flex-col rounded-xl border bg-card shadow-sm overflow-hidden sk-transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md',
      done && 'border-emerald-500/40'
    )}>
      <div className={cn('h-1.5 w-full bg-gradient-to-r', ACCENTS[lesson.category])} />
      <div className="flex flex-1 flex-col p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {done && (
              <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 gap-1">
                <CheckCircle2 className="h-3 w-3" /> Mastered
              </Badge>
            )}
            <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight group-hover:text-primary sk-transition">{lesson.name}</h3>
            <StatusBadge status={lesson.status} />
          </div>
          <p className="text-sm text-muted-foreground leading-snug">{lesson.tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {lesson.year}</span>
          <span className="inline-flex items-center gap-1"><PlayCircle className="h-3.5 w-3.5" /> {lesson.howItWorks.length} animated steps</span>
          {scores[lesson.slug] !== undefined && <span className="text-emerald-700 dark:text-emerald-300">Quiz {scores[lesson.slug]}/{lesson.quiz.length}</span>}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <Button asChild size="sm" className="gap-1.5">
            <Link href={`/learn/${lesson.slug}`}>
              Open lesson <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost" className="gap-1.5 text-muted-foreground">
            <Link href={lesson.toolHref}>Try tool</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

export function LessonGrid() {
  const { completed, hydrated } = useLessonProgress();

  return (
    <div className="space-y-10">
      {hydrated && completed.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-800 dark:text-emerald-200">
          <Sparkles className="h-4 w-4 shrink-0" />
          You have completed {completed.length} of {LESSONS.length} lessons. Keep going — each quiz marks a lesson as mastered.
        </div>
      )}

      {CATEGORY_ORDER.map((category) => {
        const items = LESSONS.filter((l) => l.category === category);
        if (items.length === 0) return null;
        const meta = LESSON_CATEGORIES[category];
        return (
          <section key={category} aria-labelledby={`cat-${category}`} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2">
              <h2 id={`cat-${category}`} className="text-xl font-bold tracking-tight">{meta.label}</h2>
              <p className="text-xs text-muted-foreground">{meta.description}</p>
            </div>
            <div className={`grid gap-4 ${items.length > 2 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'}`}>
              {items.map((lesson) => (
                <LessonCard key={lesson.slug} lesson={lesson} index={LESSONS.findIndex((l) => l.slug === lesson.slug)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

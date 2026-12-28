import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Globe2,
  Lightbulb,
  ListOrdered,
  ShieldAlert,
  UserRound,
  XCircle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LessonQuiz } from '@/components/lesson/LessonQuiz';
import { StatusBadge } from '@/components/lesson/status-badge';
import { LessonVisual } from '@/components/lesson/LessonVisual';
import {
  getAdjacentLessons,
  getLesson,
  getLessonHref,
  LESSON_CATEGORIES,
  LESSONS,
  type Lesson,
} from '@/lib/lessons';
import { SITE_URL } from '@/lib/site';

interface PageProps {
  params: Promise<{ algorithm: string }>;
}

export function generateStaticParams() {
  return LESSONS.map((lesson) => ({ algorithm: lesson.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { algorithm } = await params;
  const lesson = getLesson(algorithm);
  if (!lesson) return { title: 'Lesson not found' };
  const url = `${SITE_URL}/learn/${lesson.slug}`;
  return {
    title: `${lesson.name} — How It Works, History & Security`,
    description: `${lesson.tagline}. An interactive, step-by-step lesson covering the history, mechanics, worked examples, strengths, flaws and modern uses of ${lesson.name}.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${lesson.name} | SalaKey Learn`,
      description: lesson.tagline,
      url,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${lesson.name} | SalaKey Learn`,
      description: lesson.tagline,
    },
  };
}

function FactCard({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-sm font-medium leading-snug mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function BulletList({
  items,
  tone,
}: {
  items: string[];
  tone: 'good' | 'bad';
}) {
  const Icon = tone === 'good' ? CheckCircle2 : XCircle;
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
          <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${tone === 'good' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function lessonJsonLd(lesson: Lesson) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${lesson.name} — Complete Interactive Lesson`,
    description: `${lesson.intro} ${lesson.tagline}`,
    url: `${SITE_URL}/learn/${lesson.slug}`,
    educationalLevel: 'Beginner to intermediate',
    learningResourceType: 'Interactive lesson',
    teaches: lesson.name,
    inLanguage: 'en',
    isAccessibleForFree: true,
    author: { '@type': 'Person', name: 'Blessed T Saunyama', url: 'https://saunyamabt.dev' },
    provider: { '@type': 'Organization', name: 'SalaKey', url: SITE_URL },
    about: lesson.name,
    dateCreated: lesson.year,
  };
}

export default async function LessonPage({ params }: PageProps) {
  const { algorithm } = await params;
  const lesson = getLesson(algorithm);
  if (!lesson) notFound();

  const { prev, next } = getAdjacentLessons(lesson.slug);
  const category = LESSON_CATEGORIES[lesson.category];
  const related = lesson.related
    .map((slug) => getLesson(slug === 'pbkdf2-note' ? 'aes-gcm' : slug))
    .filter((item): item is Lesson => Boolean(item) && item?.slug !== lesson.slug);

  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 max-w-5xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(lessonJsonLd(lesson)) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-xs text-muted-foreground">
          <li><Link href="/" className="hover:text-foreground">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/learn" className="hover:text-foreground">Learn</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground" aria-current="page">{lesson.shortName}</li>
        </ol>
      </nav>

      {/* Hero */}
      <header className="space-y-5 pb-8 border-b">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{category.label}</Badge>
          <StatusBadge status={lesson.status} />
          <Badge variant="outline" className="font-mono">{lesson.year}</Badge>
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-headline">{lesson.name}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{lesson.tagline}</p>
        </div>
        <p className="text-base leading-relaxed max-w-3xl">{lesson.intro}</p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button asChild className="gap-2">
            <Link href={lesson.toolHref}><FlaskConical className="h-4 w-4" /> Try {lesson.shortName} in the tool</Link>
          </Button>
          {lesson.extraLink && (
            <Button asChild variant="outline" className="gap-2">
              <Link href={lesson.extraLink.href}>{lesson.extraLink.label} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          )}
          <Button asChild variant="ghost" className="gap-2">
            <Link href="/learn"><ArrowLeft className="h-4 w-4" /> All lessons</Link>
          </Button>
        </div>
      </header>

      {/* Animated visualizer */}
      <section aria-labelledby="animation-heading" className="py-10 space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 id="animation-heading" className="text-xl sm:text-2xl font-bold tracking-tight">Watch it work, step by step</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Press Play or click any step number to follow the illustrated walkthrough. Every example uses verified values.
        </p>
        <LessonVisual kind={lesson.visual} />
      </section>

      {/* Origin */}
      <section aria-labelledby="history-heading" className="py-8 border-t space-y-5">
        <h2 id="history-heading" className="text-xl sm:text-2xl font-bold tracking-tight">How it began</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <FactCard icon={Calendar} label="When" value={lesson.year} />
          <FactCard icon={UserRound} label="Who created it" value={lesson.inventor} />
          <FactCard icon={Globe2} label="Where" value={lesson.origin} />
        </div>
        <div className="space-y-3 text-sm sm:text-base leading-relaxed text-foreground/90">
          {lesson.history.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
        </div>
      </section>

      {/* Mechanics */}
      <section aria-labelledby="works-heading" className="py-8 border-t space-y-5">
        <h2 id="works-heading" className="flex items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight">
          <ListOrdered className="h-5 w-5 text-primary" /> How it works
        </h2>
        <ol className="space-y-3">
          {lesson.howItWorks.map((step, i) => (
            <li key={step.title} className="flex gap-4 rounded-xl border bg-card p-4 shadow-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-mono text-sm font-bold">
                {i + 1}
              </span>
              <div className="space-y-1">
                <h3 className="font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Worked example */}
      <section aria-labelledby="example-heading" className="py-8 border-t space-y-4">
        <h2 id="example-heading" className="text-xl sm:text-2xl font-bold tracking-tight">Worked example</h2>
        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/40 pb-3">
            <CardTitle className="text-base">{lesson.workedExample.title}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            <dl className="space-y-2.5">
              {lesson.workedExample.lines.map((line) => (
                <div key={line.label} className="grid gap-1 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pt-0.5">{line.label}</dt>
                  <dd className="font-mono text-xs sm:text-sm break-all text-foreground">{line.value}</dd>
                </div>
              ))}
            </dl>
            {lesson.workedExample.note && (
              <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                {lesson.workedExample.note}
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Strengths & flaws */}
      <section aria-labelledby="tradeoffs-heading" className="py-8 border-t space-y-5">
        <h2 id="tradeoffs-heading" className="text-xl sm:text-2xl font-bold tracking-tight">Advantages & flaws</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Advantages</CardTitle></CardHeader>
            <CardContent><BulletList items={lesson.advantages} tone="good" /></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" /> Flaws & limitations</CardTitle></CardHeader>
            <CardContent><BulletList items={lesson.flaws} tone="bad" /></CardContent>
          </Card>
        </div>
        <Card className="border-rose-500/25">
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" /> Known attacks & failure modes</CardTitle></CardHeader>
          <CardContent><BulletList items={lesson.attacks} tone="bad" /></CardContent>
        </Card>
      </section>

      {/* Modern usage & verdict */}
      <section aria-labelledby="usage-heading" className="py-8 border-t space-y-5">
        <h2 id="usage-heading" className="text-xl sm:text-2xl font-bold tracking-tight">Where it is used today</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {lesson.usedToday.map((use) => (
            <li key={use} className="flex items-start gap-2 rounded-lg border bg-muted/30 px-3 py-2.5 text-sm leading-snug">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {use}
            </li>
          ))}
        </ul>
        <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
          <Lightbulb className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Bottom line</p>
            <p className="text-sm sm:text-base font-medium leading-relaxed mt-1">{lesson.verdict}</p>
          </div>
        </div>
      </section>

      {/* Quiz */}
      <div className="py-8 border-t">
        <LessonQuiz slug={lesson.slug} questions={lesson.quiz} />
      </div>

      {/* Related + prev/next */}
      <section aria-label="Continue learning" className="py-8 border-t space-y-5">
        {related.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Related lessons</h2>
            <div className="flex flex-wrap gap-2">
              {related.map((item) => (
                <Button key={item.slug} asChild variant="outline" size="sm" className="gap-1.5">
                  <Link href={getLessonHref(item.slug)}>{item.shortName} <ArrowRight className="h-3.5 w-3.5" /></Link>
                </Button>
              ))}
            </div>
          </div>
        )}
        <nav className="grid gap-3 sm:grid-cols-2" aria-label="Lesson navigation">
          {prev ? (
            <Link href={`/learn/${prev.slug}`} className="group rounded-xl border bg-card p-4 shadow-sm hover:border-primary/50 sk-transition">
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Previous lesson</span>
              <span className="mt-1 block font-semibold group-hover:text-primary">{prev.name}</span>
            </Link>
          ) : <div className="hidden sm:block" />}
          {next && (
            <Link href={`/learn/${next.slug}`} className="group rounded-xl border bg-card p-4 text-right shadow-sm hover:border-primary/50 sk-transition">
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next lesson <ArrowRight className="h-3.5 w-3.5" /></span>
              <span className="mt-1 block font-semibold group-hover:text-primary">{next.name}</span>
            </Link>
          )}
        </nav>
        <p className="text-center text-xs text-muted-foreground pt-2">
          Want to experiment with real inputs? <Link href={lesson.toolHref} className="text-primary underline underline-offset-4">Open the crypto tool <ExternalLink className="inline h-3 w-3" /></Link>
        </p>
      </section>
    </main>
  );
}

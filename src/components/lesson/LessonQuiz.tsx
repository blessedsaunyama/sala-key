'use client';

import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useLessonProgress } from '@/components/lesson/LessonProgress';
import type { LessonQuizQuestion } from '@/lib/lessons';
import { cn } from '@/lib/utils';

export function LessonQuiz({ slug, questions }: { slug: string; questions: LessonQuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const { markComplete } = useLessonProgress();

  const score = questions.reduce(
    (total, q, i) => total + (answers[i] === q.answer ? 1 : 0),
    0
  );
  const perfect = score === questions.length;

  const submit = () => {
    setSubmitted(true);
    if (perfect) markComplete(slug, questions.length);
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <section aria-labelledby="quiz-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="quiz-heading" className="text-xl font-bold tracking-tight">Check your understanding</h2>
          <p className="text-sm text-muted-foreground">{questions.length} quick questions · answer all to test yourself</p>
        </div>
        {submitted && (
          <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold', perfect ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300')}>
            {perfect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {score} / {questions.length} correct
          </span>
        )}
      </div>

      <div className="space-y-5">
        {questions.map((q, qi) => {
          const chosen = answers[qi];
          const correct = chosen === q.answer;
          return (
            <div key={q.question} className="rounded-xl border bg-card p-4 sm:p-5 shadow-sm space-y-3">
              <p className="font-semibold leading-snug">
                <span className="text-primary font-mono mr-2">{qi + 1}.</span>{q.question}
              </p>
              <div className="grid gap-2" role="group" aria-label={`Options for question ${qi + 1}`}>
                {q.options.map((option, oi) => {
                  const isChosen = chosen === oi;
                  const isRight = submitted && oi === q.answer;
                  const isWrong = submitted && isChosen && !correct;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isChosen}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={cn(
                        'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm sk-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        isRight && 'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
                        isWrong && 'border-rose-500/60 bg-rose-500/10 text-rose-800 dark:text-rose-200',
                        !submitted && isChosen && 'border-primary bg-primary/10 text-foreground',
                        !submitted && !isChosen && 'bg-muted/30 hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <span className="font-mono text-xs font-bold opacity-70 mt-0.5">{String.fromCharCode(65 + oi)}</span>
                      <span className="flex-1">{option}</span>
                      {isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                      {isWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className={cn('text-xs leading-relaxed rounded-md px-3 py-2', correct ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200' : 'bg-muted text-muted-foreground')}>
                  <strong>{correct ? 'Correct.' : 'Answer: ' + q.options[q.answer] + '.'}</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <Button onClick={submit} disabled={Object.keys(answers).length < questions.length}>
            Submit answers
          </Button>
        ) : (
          <Button variant="outline" onClick={retry} className="gap-1.5">
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
        )}
        {!submitted && Object.keys(answers).length < questions.length && (
          <span className="text-xs text-muted-foreground">
            {questions.length - Object.keys(answers).length} question{questions.length - Object.keys(answers).length === 1 ? '' : 's'} remaining
          </span>
        )}
        {submitted && perfect && (
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Lesson marked as complete — nice work!
          </span>
        )}
      </div>
    </section>
  );
}

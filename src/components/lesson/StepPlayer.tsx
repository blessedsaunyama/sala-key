'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface AnimationStep {
  title: string;
  caption: string;
  render: () => ReactNode;
}

interface StepPlayerProps {
  steps: AnimationStep[];
  label: string;
  intervalMs?: number;
  children?: ReactNode;
}

export function StepPlayer({ steps, label, intervalMs = 4200, children }: StepPlayerProps) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep((s) => s + 1), intervalMs);
    return () => window.clearTimeout(id);
  }, [playing, step, steps.length, intervalMs]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (step >= steps.length - 1) setStep(0);
      setPlaying(true);
    }
  };

  const goTo = (index: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(steps.length - 1, index)));
  };

  const current = steps[step];

  return (
    <div
      role="region"
      aria-label={label}
      className="rounded-xl border bg-card overflow-hidden shadow-sm"
    >
      {/* Step progress */}
      <div className="flex gap-1 bg-muted/40 p-2" aria-hidden="true">
        {steps.map((s, i) => (
          <div
            key={s.title}
            className={cn(
              'h-1.5 flex-1 rounded-full sk-transition',
              i <= step ? 'bg-primary' : 'bg-border'
            )}
          />
        ))}
      </div>

      {/* Illustration stage */}
      <div className="relative min-h-[280px] sm:min-h-[320px] px-4 py-6 sm:px-8 sm:py-8 bg-gradient-to-b from-background to-muted/30 overflow-hidden">
        <div key={step} className="sk-pop relative z-10">
          {current.render()}
        </div>
      </div>

      {/* Narration & controls */}
      <div className="border-t bg-card px-4 py-4 sm:px-6 space-y-3">
        <div aria-live="polite" className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Step {step + 1} of {steps.length} · {current.title}
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">{current.caption}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="icon" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label="Previous step">
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button size="sm" onClick={togglePlay} className="gap-1.5 min-w-[104px]">
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? 'Pause' : step >= steps.length - 1 ? 'Replay' : 'Play steps'}
            </Button>
            <Button variant="outline" size="icon" onClick={() => goTo(step + 1)} disabled={step === steps.length - 1} aria-label="Next step">
              <SkipForward className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => goTo(0)} aria-label="Restart animation">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to animation step">
            {steps.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-current={i === step ? 'step' : undefined}
                title={s.title}
                onClick={() => goTo(i)}
                className={cn(
                  'h-7 w-7 rounded-md text-xs font-semibold sk-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  i === step
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {children && <div className="border-t bg-muted/20 px-4 py-4 sm:px-6">{children}</div>}
    </div>
  );
}

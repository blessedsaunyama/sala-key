'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Eraser,
  Info,
  KeyRound,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { analyzeText, describeIc } from '@/lib/analysis';
import { MAX_INPUT_CHARS } from '@/lib/crypto-shared';
import {
  SAMPLE_CAESAR_CIPHERTEXT,
  SAMPLE_PARAGRAPH,
  SAMPLE_VIGENERE_CIPHERTEXT,
} from '@/lib/samples';

const chartConfig = {
  actual: { label: 'Ciphertext', color: 'hsl(var(--primary))' },
  english: { label: 'English average', color: 'hsl(var(--chart-2))' },
} satisfies ChartConfig;

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function AnalysisTool() {
  const [text, setText] = useState('');
  const [chartMode, setChartMode] = useState<'percent' | 'count'>('percent');

  // Allow "Analyze frequencies" links from the Crypto Tool to prefill ciphertext.
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get('text');
    if (shared) setText(shared.slice(0, MAX_INPUT_CHARS));
  }, []);

  const analysis = useMemo(() => analyzeText(text), [text]);
  const icDescription = describeIc(analysis.indexOfCoincidence, analysis.letterCount);

  const chartData = useMemo(
    () =>
      analysis.frequencies.map((item) => ({
        name: item.char,
        actual: chartMode === 'percent' ? Number(item.percentage.toFixed(2)) : item.count,
        english:
          chartMode === 'percent' ? Number(item.englishPercentage.toFixed(2)) : undefined,
      })),
    [analysis.frequencies, chartMode]
  );

  const bestGuess = analysis.caesarGuesses[0];
  const enoughLetters = analysis.letterCount >= 30;

  function loadSample(kind: 'caesar' | 'vigenere' | 'plaintext') {
    if (kind === 'caesar') setText(SAMPLE_CAESAR_CIPHERTEXT);
    else if (kind === 'vigenere') setText(SAMPLE_VIGENERE_CIPHERTEXT);
    else setText(SAMPLE_PARAGRAPH);
  }

  const toolLink = (params: Record<string, string | number>) => {
    const query = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)])
    );
    return `/?${query.toString()}`;
  };

  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
            <BarChart3 className="h-3.5 w-3.5" /> Cryptanalysis Workbench
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
            Frequency Analysis
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Measure letter frequencies, Index of Coincidence, Caesar shift likelihood and possible
            Vigenère key lengths directly in your browser.
          </p>
        </div>

        <Card>
          <CardHeader className="border-b bg-muted/30">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Ciphertext Input</CardTitle>
                <CardDescription>
                  Paste any ciphertext or text. Analysis runs locally on your device — nothing is sent to a server.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => loadSample('caesar')} className="gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Caesar sample
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => loadSample('vigenere')} className="gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Vigenère sample
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => loadSample('plaintext')} className="gap-1.5">
                  Plain English
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setText('')} disabled={!text} className="gap-1.5">
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-2">
            <Label htmlFor="analysis-text">Text to analyze</Label>
            <Textarea
              id="analysis-text"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_INPUT_CHARS))}
              placeholder="Paste ciphertext here, or load a sample to see the statistics…"
              className="min-h-[150px] font-code resize-y"
            />
            <p className="text-xs text-muted-foreground">
              {text.length.toLocaleString()} characters · {analysis.letterCount.toLocaleString()} A–Z letters (spaces, digits and punctuation are ignored)
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Letters analyzed"
            value={analysis.letterCount.toLocaleString()}
            hint={`${analysis.uniqueLetters} distinct letters of 26`}
          />
          <StatCard
            label="Index of Coincidence"
            value={analysis.indexOfCoincidence.toFixed(4)}
            hint={`English ≈ 0.066 · Random ≈ 0.0385 · ${icDescription.label}`}
          />
          <StatCard
            label="Chi-squared vs English"
            value={analysis.chiSquared.toFixed(1)}
            hint={
              analysis.chiSquared < 150
                ? 'Close to English distribution'
                : analysis.chiSquared < 400
                  ? 'Moderate deviation'
                  : 'Far from plain English'
            }
          />
          <StatCard
            label="Most common letters"
            value={analysis.topLetters.map((item) => item.char).join(', ') || '—'}
            hint="English: E, T, A, O, I, N"
          />
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Letter Frequency Chart</CardTitle>
              <CardDescription>
                Compare the observed distribution against typical English prose.
              </CardDescription>
            </div>
            <div className="inline-flex rounded-md border bg-muted/40 p-1">
              <Button
                type="button"
                size="sm"
                variant={chartMode === 'percent' ? 'secondary' : 'ghost'}
                onClick={() => setChartMode('percent')}
                className="h-7 text-xs"
              >
                Percentage vs English
              </Button>
              <Button
                type="button"
                size="sm"
                variant={chartMode === 'count' ? 'secondary' : 'ghost'}
                onClick={() => setChartMode('count')}
                className="h-7 text-xs"
              >
                Raw counts
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {chartMode === 'percent' && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Your ciphertext
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-chart-2" /> English average
                </span>
              </div>
            )}
            <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
              <BarChart data={chartData} margin={{ top: 12, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  allowDecimals={chartMode === 'percent'}
                />
                <ChartTooltip
                  cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
                  content={<ChartTooltipContent />}
                />
                <Bar dataKey="actual" fill="var(--color-actual)" radius={[4, 4, 0, 0]} />
                {chartMode === 'percent' && (
                  <Bar dataKey="english" fill="var(--color-english)" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ChartContainer>

            <details className="group text-sm">
              <summary className="cursor-pointer select-none text-xs font-medium text-primary hover:underline">
                Show exact frequency table
              </summary>
              <div className="mt-3 max-h-80 overflow-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Letter</TableHead>
                      <TableHead className="text-right">Count</TableHead>
                      <TableHead className="text-right">Your %</TableHead>
                      <TableHead className="text-right">English %</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analysis.frequencies.map((item) => (
                      <TableRow key={item.char}>
                        <TableCell className="font-code font-semibold">{item.char}</TableCell>
                        <TableCell className="text-right tabular-nums">{item.count}</TableCell>
                        <TableCell className="text-right tabular-nums">{item.percentage.toFixed(2)}%</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {item.englishPercentage.toFixed(2)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </details>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" /> Vigenère Key-Length Clues
              </CardTitle>
              <CardDescription>
                Periodic Index of Coincidence and Kasiski examination of repeated 3-letter sequences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {!enoughLetters ? (
                <p className="text-muted-foreground">
                  Paste at least 30 letters to get meaningful statistical estimates.
                </p>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Best periods by average IC (2–12)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {analysis.periodicIc.slice(0, 4).map((item) => (
                        <Badge key={item.period} variant="secondary" className="font-code">
                          period {item.period}: {item.avgIc.toFixed(3)}
                        </Badge>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      A spike near the true keyword length happens because each column then contains
                      letters shifted by the same amount.
                    </p>
                  </div>

                  {analysis.repeatedSequences.length > 0 ? (
                    <div className="space-y-2 border-t pt-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Kasiski: repeated trigrams (letter positions)
                      </p>
                      <ul className="space-y-1.5 font-code text-xs">
                        {analysis.repeatedSequences.slice(0, 4).map((item) => (
                          <li key={item.sequence} className="flex flex-wrap gap-x-2">
                            <span className="font-semibold text-foreground">{item.sequence}</span>
                            <span className="text-muted-foreground">×{item.count}</span>
                            <span className="text-muted-foreground">
                              spacings: {item.distances.slice(0, 6).join(', ')}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-muted-foreground">
                        GCD of all spacings: <strong className="font-code text-foreground">{analysis.kasiskiGcd || '—'}</strong>
                      </p>
                      {analysis.kasiskiCandidates.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-muted-foreground">Candidate key lengths:</span>
                          {analysis.kasiskiCandidates.map((item) => (
                            <Badge key={item.length} variant="outline" className="font-code">
                              {item.length} ({Math.round(item.score * 100)}%)
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="border-t pt-3 text-xs text-muted-foreground">
                      No repeated 3-letter sequences found yet. Longer ciphertexts reveal more repeated
                      segments for Kasiski examination.
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" /> Caesar Shift Estimator
              </CardTitle>
              <CardDescription>
                Tests all 25 shifts and ranks them by chi-squared fit against English frequencies.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {!bestGuess ? (
                <p className="text-muted-foreground">Paste at least 10 letters to rank Caesar shifts.</p>
              ) : (
                <>
                  <div className="space-y-2">
                    {analysis.caesarGuesses.map((guess, index) => (
                      <div
                        key={guess.shift}
                        className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant={index === 0 ? 'default' : 'secondary'} className="font-code">
                            shift {guess.shift}
                          </Badge>
                          {guess.shift === 13 && <span className="text-xs text-muted-foreground">ROT13</span>}
                          {guess.shift === 0 && <span className="text-xs text-muted-foreground">no shift</span>}
                        </div>
                        <span className="font-code text-xs tabular-nums text-muted-foreground">
                          χ² {guess.chiSquared.toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {bestGuess.chiSquared < 150 && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      Strong monoalphabetic signal — shift {bestGuess.shift} is very likely the correct decryption shift.
                    </p>
                  )}
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link
                      href={toolLink({
                        tab: 'cipher',
                        algo: 'caesar',
                        direction: 'decrypt',
                        shift: bestGuess.shift === 0 ? 25 : bestGuess.shift,
                        text: text.slice(0, MAX_INPUT_CHARS),
                      })}
                    >
                      Try shift {bestGuess.shift === 0 ? 25 : bestGuess.shift} in the Crypto Tool
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-primary/20 bg-accent/30">
          <CardHeader>
            <CardTitle>Why This Matters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              English letters are far from uniform: <strong className="text-foreground">E, T, A, O, I, N</strong>{' '}
              appear much more often than <strong className="text-foreground">Q, Z, J, X</strong>. A{' '}
              <strong className="text-foreground">Caesar cipher</strong> merely slides those peaks along the
              alphabet, so the Index of Coincidence stays near 0.066 — the tell-tale fingerprint of a
              single substitution alphabet. Finding the right shift is just matching the shifted peaks.
            </p>
            <p>
              The <strong className="text-foreground">Vigenère cipher</strong> was long called{' '}
              <em>le chiffrage indéchiffrable</em> because it uses a repeating keyword to mix several
              Caesar alphabets. That flattens the overall letter distribution (IC drifts toward ~0.038,
              close to random) and hides the peaks. Two classical attacks still apply:{' '}
              <strong className="text-foreground">Kasiski examination</strong> looks for repeated
              sequences whose spacings share common divisors, while{' '}
              <strong className="text-foreground">periodic Index of Coincidence</strong> measures each
              column separately until the columns look English-like again — revealing the keyword length.
              Once the length is known, each column reduces to a simple Caesar cipher.
            </p>
            <p>
              Modern authenticated ciphers such as <strong className="text-foreground">AES-256-GCM</strong>{' '}
              produce ciphertext that is indistinguishable from random noise (IC ≈ 0.0385), making
              frequency analysis useless against them. The real lesson: keep the key secret, use a
              unique IV, and never invent your own cipher.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Eraser className="h-3.5 w-3.5 text-primary" />
              <Button asChild variant="link" size="sm" className="h-auto p-0 text-xs">
                <Link href="/?tab=cipher&algo=vigenere&direction=decrypt">Try decrypting a Vigenère ciphertext</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

'use client';

import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Binary,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';

import { runCryptoTool } from '@/app/actions';
import { CopyButton } from '@/components/CopyButton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  CIPHER_ALGORITHMS,
  ENCODING_ALGORITHMS,
  HASH_ALGORITHMS,
  MAX_INPUT_CHARS,
  getCipherInfo,
  getEncodingInfo,
  getHashInfo,
  type CipherAlgorithm,
  type CryptoResponse,
  type EncodingAlgorithm,
  type HashAlgorithm,
  type HashFormat,
  type SecurityStatus,
} from '@/lib/crypto-shared';
import {
  ENCODE_SAMPLE_TEXT,
  HASH_SAMPLE_TEXT,
  SAMPLE_AES_CBC_CIPHERTEXT,
  SAMPLE_AES_GCM_CIPHERTEXT,
  SAMPLE_AES_PASSPHRASE,
  SAMPLE_AES_PLAINTEXT,
  SAMPLE_CAESAR_CIPHERTEXT,
  SAMPLE_PARAGRAPH,
  SAMPLE_VIGENERE_CIPHERTEXT,
  SAMPLE_VIGENERE_KEY,
} from '@/lib/samples';

type Mode = 'cipher' | 'hash' | 'encode';
type Direction = 'encrypt' | 'decrypt';
type EncodeDirection = 'encode' | 'decode';

const badgeByStatus: Record<SecurityStatus, { label: string; className: string }> = {
  recommended: {
    label: 'Recommended',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  legacy: {
    label: 'Legacy / compatible',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  broken: {
    label: 'Avoid for security',
    className: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
  historical: {
    label: 'Classical',
    className: 'border-primary/25 bg-primary/10 text-primary',
  },
};

function SecurityBadge({ status }: { status: SecurityStatus }) {
  const item = badgeByStatus[status];
  return <Badge variant="outline" className={item.className}>{item.label}</Badge>;
}

function InputMeta({ text }: { text: string }) {
  const bytes = new TextEncoder().encode(text).length;
  return (
    <p className="text-xs text-muted-foreground tabular-nums">
      {text.length.toLocaleString()} chars · {bytes.toLocaleString()} UTF-8 bytes
    </p>
  );
}

function downloadText(value: string) {
  const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'salakey-output.txt';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CipherForm() {
  const [mode, setMode] = useState<Mode>('cipher');

  // Cipher state
  const [cipherAlgo, setCipherAlgo] = useState<CipherAlgorithm>('aes-gcm');
  const [direction, setDirection] = useState<Direction>('encrypt');
  const [cipherKey, setCipherKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [shift, setShift] = useState(3);
  const [cipherInput, setCipherInput] = useState('');
  const [cipherOutput, setCipherOutput] = useState('');

  // Hash state
  const [hashAlgo, setHashAlgo] = useState<HashAlgorithm>('sha256');
  const [hashFormat, setHashFormat] = useState<HashFormat>('hex');
  const [useHmac, setUseHmac] = useState(false);
  const [hmacKey, setHmacKey] = useState('');
  const [showHmacKey, setShowHmacKey] = useState(false);
  const [expectedHash, setExpectedHash] = useState('');
  const [hashInput, setHashInput] = useState('');
  const [hashOutput, setHashOutput] = useState('');

  // Encoding state
  const [encodeAlgo, setEncodeAlgo] = useState<EncodingAlgorithm>('base64');
  const [encodeDirection, setEncodeDirection] = useState<EncodeDirection>('encode');
  const [encodeInput, setEncodeInput] = useState('');
  const [encodeOutput, setEncodeOutput] = useState('');

  const [pending, setPending] = useState(false);
  const [response, setResponse] = useState<CryptoResponse | null>(null);

  // Prefill from shareable example links (client-only, no Suspense requirement).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get('tab') ?? params.get('mode');
    const algo = params.get('algo');

    let target: Mode =
      requestedTab === 'cipher' || requestedTab === 'hash' || requestedTab === 'encode'
        ? requestedTab
        : 'cipher';

    if (algo) {
      if (CIPHER_ALGORITHMS.some((a) => a.value === algo)) {
        setCipherAlgo(algo as CipherAlgorithm);
      } else if (HASH_ALGORITHMS.some((a) => a.value === algo)) {
        target = 'hash';
        setHashAlgo(algo as HashAlgorithm);
      } else if (ENCODING_ALGORITHMS.some((a) => a.value === algo)) {
        target = 'encode';
        setEncodeAlgo(algo as EncodingAlgorithm);
      }
    }
    setMode(target);

    const dir = params.get('direction');
    if (dir === 'encrypt' || dir === 'decrypt') setDirection(dir);
    if (dir === 'encode' || dir === 'decode') setEncodeDirection(dir);

    const shiftParam = Number(params.get('shift'));
    if (Number.isInteger(shiftParam) && shiftParam >= 1 && shiftParam <= 25) {
      setShift(shiftParam);
    }

    const textParam = params.get('text');
    if (textParam) {
      const clipped = textParam.slice(0, MAX_INPUT_CHARS);
      if (target === 'cipher') setCipherInput(clipped);
      else if (target === 'hash') setHashInput(clipped);
      else setEncodeInput(clipped);
    }

    const keyParam = params.get('key');
    if (keyParam) setCipherKey(keyParam.slice(0, 2_000));
  }, []);

  // Clear stale errors when the user changes mode or algorithm.
  useEffect(() => {
    setResponse(null);
  }, [mode, cipherAlgo, direction, hashAlgo, hashFormat, useHmac, encodeAlgo, encodeDirection]);

  const cipherInfo = getCipherInfo(cipherAlgo);
  const hashInfo = getHashInfo(hashAlgo);
  const encodingInfo = getEncodingInfo(encodeAlgo);
  const invalidVigenereKey = cipherAlgo === 'vigenere' && /[^A-Za-z]/.test(cipherKey);

  function generateKey() {
    const bytes = new Uint8Array(cipherAlgo === 'vigenere' ? 12 : 24);
    window.crypto.getRandomValues(bytes);
    if (cipherAlgo === 'vigenere') {
      setCipherKey(Array.from(bytes, (b) => String.fromCharCode(65 + (b % 26))).join(''));
    } else {
      setCipherKey(Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''));
    }
    setShowKey(true);
    setResponse(null);
  }

  function generateHmacKey() {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    setHmacKey(Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''));
    setShowHmacKey(true);
    setResponse(null);
  }

  function loadSample() {
    setResponse(null);
    if (mode === 'cipher') {
      switch (cipherAlgo) {
        case 'aes-gcm':
          if (direction === 'decrypt') {
            setCipherInput(SAMPLE_AES_GCM_CIPHERTEXT);
          } else {
            setCipherInput(SAMPLE_AES_PLAINTEXT);
          }
          setCipherKey(SAMPLE_AES_PASSPHRASE);
          setCipherOutput('');
          break;
        case 'aes-cbc':
          setCipherInput(direction === 'decrypt' ? SAMPLE_AES_CBC_CIPHERTEXT : SAMPLE_AES_PLAINTEXT);
          setCipherKey(SAMPLE_AES_PASSPHRASE);
          setCipherOutput('');
          break;
        case 'vigenere':
          setCipherInput(direction === 'decrypt' ? SAMPLE_VIGENERE_CIPHERTEXT : SAMPLE_PARAGRAPH);
          setCipherKey(SAMPLE_VIGENERE_KEY);
          setCipherOutput('');
          break;
        case 'caesar':
          setCipherInput(direction === 'decrypt' ? SAMPLE_CAESAR_CIPHERTEXT : SAMPLE_PARAGRAPH);
          setShift(7);
          setCipherOutput('');
          break;
      }
    } else if (mode === 'hash') {
      setHashInput(HASH_SAMPLE_TEXT);
      setHashOutput('');
      setExpectedHash('');
    } else {
      setEncodeInput(ENCODE_SAMPLE_TEXT);
      setEncodeOutput('');
    }
  }

  async function execute(target: Mode = mode) {
    if (pending) return;
    setPending(true);
    setResponse(null);
    try {
      if (target === 'cipher') {
        const result = await runCryptoTool({
          mode: 'cipher',
          text: cipherInput,
          algorithm: cipherAlgo,
          direction,
          key: cipherKey,
          shift: cipherAlgo === 'caesar' ? shift : undefined,
        });
        setResponse(result);
        setCipherOutput(result.ok && result.result !== undefined ? result.result : '');
      } else if (target === 'hash') {
        const result = await runCryptoTool({
          mode: 'hash',
          text: hashInput,
          algorithm: hashAlgo,
          outputFormat: hashFormat,
          hmacKey: useHmac ? hmacKey : '',
          expectedHash,
        });
        setResponse(result);
        setHashOutput(result.ok && result.result !== undefined ? result.result : '');
      } else {
        const result = await runCryptoTool({
          mode: 'encode',
          text: encodeInput,
          algorithm: encodeAlgo,
          direction: encodeDirection,
        });
        setResponse(result);
        setEncodeOutput(result.ok && result.result !== undefined ? result.result : '');
      }
    } catch {
      setResponse({ ok: false, message: 'Could not reach the server. Please try again.' });
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void execute();
  }

  function handleShortcut(event: KeyboardEvent<HTMLTextAreaElement>, target: Mode) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      void execute(target);
    }
  }

  const currentOutput =
    mode === 'cipher' ? cipherOutput : mode === 'hash' ? hashOutput : encodeOutput;
  const canSwap = mode === 'cipher' || mode === 'encode';

  function swapOutputToInput() {
    if (!canSwap) return;
    setResponse(null);
    if (mode === 'cipher') {
      setCipherInput(cipherOutput);
      setCipherOutput('');
      setDirection(direction === 'encrypt' ? 'decrypt' : 'encrypt');
    } else {
      setEncodeInput(encodeOutput);
      setEncodeOutput('');
      setEncodeDirection(encodeDirection === 'encode' ? 'decode' : 'encode');
    }
  }

  return (
    <Card className="w-full overflow-hidden shadow-md">
      <CardHeader className="border-b bg-muted/30 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Crypto Engine
            </CardTitle>
            <CardDescription className="mt-1">
              Encrypt, hash, encode and verify — powered by Node.js cryptography with server-side validation.
            </CardDescription>
          </div>
          <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
            <Lock className="h-3 w-3" /> HTTPS · No stored inputs
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cipher" className="gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Encrypt / Decrypt</span>
              <span className="sm:hidden">Cipher</span>
            </TabsTrigger>
            <TabsTrigger value="hash" className="gap-1.5">
              <Hash className="h-3.5 w-3.5" />
              Hash / HMAC
            </TabsTrigger>
            <TabsTrigger value="encode" className="gap-1.5">
              <Binary className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Encode / Decode</span>
              <span className="sm:hidden">Encode</span>
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* -------------------- CIPHER -------------------- */}
            <TabsContent value="cipher" className="m-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="cipher-input">Input Text</Label>
                    <div className="flex items-center gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={loadSample} className="h-7 gap-1 px-2 text-xs">
                        <Sparkles className="h-3 w-3" /> Sample
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => { setCipherInput(''); setCipherOutput(''); setResponse(null); }}
                        disabled={!cipherInput && !cipherOutput}
                        className="h-7 gap-1 px-2 text-xs"
                      >
                        <Trash2 className="h-3 w-3" /> Clear
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    id="cipher-input"
                    value={cipherInput}
                    onChange={(e) => { setCipherInput(e.target.value); setResponse(null); }}
                    onKeyDown={(e) => handleShortcut(e, 'cipher')}
                    placeholder={direction === 'encrypt' ? 'Type or paste the message to encrypt…' : 'Paste ciphertext to decrypt…'}
                    className="min-h-[170px] font-code resize-y"
                    aria-describedby="cipher-input-meta"
                  />
                  <div id="cipher-input-meta"><InputMeta text={cipherInput} /></div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="cipher-output">Output</Label>
                    <div className="flex flex-wrap items-center gap-1">
                      <CopyButton value={cipherOutput} />
                      <Button type="button" variant="ghost" size="sm" onClick={() => downloadText(cipherOutput)} disabled={!cipherOutput} className="h-8 gap-1 px-2 text-xs">
                        <Download className="h-3.5 w-3.5" /> Save
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={swapOutputToInput} disabled={!cipherOutput} title="Use output as input and switch direction" className="h-8 gap-1 px-2 text-xs">
                        <ArrowLeftRight className="h-3.5 w-3.5" /> Swap
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    id="cipher-output"
                    value={cipherOutput}
                    readOnly
                    placeholder="Result will appear here"
                    className="min-h-[170px] font-code bg-muted/40 resize-y"
                  />
                  {cipherOutput ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <InputMeta text={cipherOutput} />
                      <Link
                        href={`/analysis?text=${encodeURIComponent(cipherOutput.slice(0, 4000))}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <BarChart3 className="h-3.5 w-3.5" /> Analyze frequencies
                      </Link>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Tip: press Ctrl/⌘ + Enter to process.</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cipher-algorithm">Algorithm</Label>
                  <Select value={cipherAlgo} onValueChange={(value) => setCipherAlgo(value as CipherAlgorithm)}>
                    <SelectTrigger id="cipher-algorithm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CIPHER_ALGORITHMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <SecurityBadge status={cipherInfo.security} />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{cipherInfo.description}</p>
                </div>

                <div className="space-y-3">
                  <Label>Direction</Label>
                  <RadioGroup
                    value={direction}
                    onValueChange={(value) => setDirection(value as Direction)}
                    className="grid grid-cols-2 gap-3"
                  >
                    <div className="flex items-center">
                      <RadioGroupItem value="encrypt" id="encrypt" className="peer" />
                      <Label htmlFor="encrypt" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium transition-colors hover:bg-accent/60 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                        Encrypt
                      </Label>
                    </div>
                    <div className="flex items-center">
                      <RadioGroupItem value="decrypt" id="decrypt" className="peer" />
                      <Label htmlFor="decrypt" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium transition-colors hover:bg-accent/60 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                        Decrypt
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              {cipherInfo.needsKey && (
                <div className="space-y-2">
                  <Label htmlFor="cipher-key">Secret Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="cipher-key"
                        type={showKey ? 'text' : 'password'}
                        value={cipherKey}
                        onChange={(e) => { setCipherKey(e.target.value); setResponse(null); }}
                        placeholder={cipherAlgo === 'vigenere' ? 'Keyword (A–Z only)' : 'Enter or generate a secret passphrase'}
                        className="font-code pr-10"
                        autoComplete="off"
                        aria-invalid={invalidVigenereKey || Boolean(response?.fieldErrors?.key)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                        aria-label={showKey ? 'Hide key' : 'Show key'}
                      >
                        {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Button type="button" variant="outline" onClick={generateKey} className="gap-1.5 whitespace-nowrap">
                      <KeyRound className="h-4 w-4" /> Generate
                    </Button>
                  </div>
                  <p className={`text-xs ${invalidVigenereKey ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                    {invalidVigenereKey ? 'Vigenère keys must contain only letters A–Z.' : cipherInfo.keyHint}
                  </p>
                  {response?.fieldErrors?.key && (
                    <p className="text-xs text-destructive">{response.fieldErrors.key[0]}</p>
                  )}
                </div>
              )}

              {cipherInfo.needsShift && (
                <div className="space-y-3 rounded-md border bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="caesar-shift">Shift Amount</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="caesar-shift"
                        type="number"
                        min={1}
                        max={25}
                        value={shift}
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          if (Number.isFinite(next)) setShift(Math.min(25, Math.max(1, Math.round(next))));
                          setResponse(null);
                        }}
                        className="h-8 w-20 text-center font-code"
                      />
                      <Button type="button" variant="secondary" size="sm" onClick={() => setShift(3)}>Caesar (3)</Button>
                      <Button type="button" variant="secondary" size="sm" onClick={() => setShift(13)}>ROT13</Button>
                    </div>
                  </div>
                  <Slider
                    value={[shift]}
                    onValueChange={(values) => { setShift(values[0]); setResponse(null); }}
                    min={1}
                    max={25}
                    step={1}
                    aria-label="Caesar shift amount"
                  />
                </div>
              )}

              <Button type="submit" size="lg" className="w-full gap-2" disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                {pending ? 'Processing…' : direction === 'encrypt' ? 'Encrypt Message' : 'Decrypt Message'}
              </Button>
            </TabsContent>

            {/* -------------------- HASH -------------------- */}
            <TabsContent value="hash" className="m-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="hash-input">Input Text</Label>
                    <div className="flex items-center gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={loadSample} className="h-7 gap-1 px-2 text-xs">
                        <Sparkles className="h-3 w-3" /> Sample
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => { setHashInput(''); setHashOutput(''); setExpectedHash(''); setResponse(null); }}
                        disabled={!hashInput && !hashOutput && !expectedHash}
                        className="h-7 gap-1 px-2 text-xs"
                      >
                        <Trash2 className="h-3 w-3" /> Clear
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    id="hash-input"
                    value={hashInput}
                    onChange={(e) => { setHashInput(e.target.value); setResponse(null); }}
                    onKeyDown={(e) => handleShortcut(e, 'hash')}
                    placeholder="Enter text to hash (even an empty string has a valid digest)…"
                    className="min-h-[150px] font-code resize-y"
                  />
                  <InputMeta text={hashInput} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="hash-output">Digest</Label>
                    <CopyButton value={hashOutput} />
                  </div>
                  <Textarea
                    id="hash-output"
                    value={hashOutput}
                    readOnly
                    placeholder="Hash will appear here"
                    className="min-h-[150px] font-code bg-muted/40 break-all resize-y"
                  />
                  <p className="text-xs text-muted-foreground">{hashInfo.label} · {hashInfo.bits}-bit output</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hash-algorithm">Algorithm</Label>
                  <Select value={hashAlgo} onValueChange={(value) => setHashAlgo(value as HashAlgorithm)}>
                    <SelectTrigger id="hash-algorithm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HASH_ALGORITHMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label} ({item.bits}-bit)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <SecurityBadge status={hashInfo.security} />
                    {hashInfo.value === 'sha3-256' && (
                      <Badge variant="outline" className="border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300">
                        FIPS 202 (not Keccak)
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{hashInfo.description}</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Output Format</Label>
                    <RadioGroup
                      value={hashFormat}
                      onValueChange={(value) => setHashFormat(value as HashFormat)}
                      className="grid grid-cols-2 gap-3"
                    >
                      <div className="flex items-center">
                        <RadioGroupItem value="hex" id="format-hex" className="peer" />
                        <Label htmlFor="format-hex" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                          Hexadecimal
                        </Label>
                      </div>
                      <div className="flex items-center">
                        <RadioGroupItem value="base64" id="format-base64" className="peer" />
                        <Label htmlFor="format-base64" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                          Base64
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/30 px-3 py-2.5">
                    <div className="space-y-0.5">
                      <Label htmlFor="use-hmac" className="cursor-pointer">Use HMAC (keyed hash)</Label>
                      <p className="text-xs text-muted-foreground">Authenticate a message with a shared secret.</p>
                    </div>
                    <Switch id="use-hmac" checked={useHmac} onCheckedChange={setUseHmac} />
                  </div>
                </div>
              </div>

              {useHmac && (
                <div className="space-y-2">
                  <Label htmlFor="hmac-key">HMAC Secret Key</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="hmac-key"
                        type={showHmacKey ? 'text' : 'password'}
                        value={hmacKey}
                        onChange={(e) => { setHmacKey(e.target.value); setResponse(null); }}
                        placeholder="Shared secret for HMAC"
                        className="font-code pr-10"
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        onClick={() => setShowHmacKey((v) => !v)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                        aria-label={showHmacKey ? 'Hide HMAC key' : 'Show HMAC key'}
                      >
                        {showHmacKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <Button type="button" variant="outline" onClick={generateHmacKey} className="gap-1.5 whitespace-nowrap">
                      <KeyRound className="h-4 w-4" /> Generate
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="expected-hash">Verify against expected digest <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input
                  id="expected-hash"
                  value={expectedHash}
                  onChange={(e) => { setExpectedHash(e.target.value); setResponse(null); }}
                  placeholder={`Paste an expected ${hashFormat.toUpperCase()} digest to compare in constant time`}
                  className="font-code"
                />
              </div>

              {hashInfo.security === 'broken' && (
                <Alert className="border-amber-500/40 bg-amber-500/10 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle className="text-amber-800 dark:text-amber-200">{hashInfo.label} is cryptographically broken</AlertTitle>
                  <AlertDescription className="text-amber-800/90 dark:text-amber-200/90">
                    Collision attacks are practical. Use SHA-256, SHA-512 or SHA3-256 for anything security-sensitive.
                    {useHmac && ' HMAC-MD5 / HMAC-SHA-1 mitigate collision attacks, but HMAC-SHA-256 is still the safer choice.'}
                  </AlertDescription>
                </Alert>
              )}

              <Button type="submit" size="lg" className="w-full gap-2" disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
                {pending ? 'Computing…' : useHmac ? `Generate HMAC-${hashInfo.label}` : `Generate ${hashInfo.label}`}
              </Button>
            </TabsContent>

            {/* -------------------- ENCODING -------------------- */}
            <TabsContent value="encode" className="m-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="encode-input">Input</Label>
                    <div className="flex items-center gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={loadSample} className="h-7 gap-1 px-2 text-xs">
                        <Sparkles className="h-3 w-3" /> Sample
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => { setEncodeInput(''); setEncodeOutput(''); setResponse(null); }}
                        disabled={!encodeInput && !encodeOutput}
                        className="h-7 gap-1 px-2 text-xs"
                      >
                        <Trash2 className="h-3 w-3" /> Clear
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    id="encode-input"
                    value={encodeInput}
                    onChange={(e) => { setEncodeInput(e.target.value); setResponse(null); }}
                    onKeyDown={(e) => handleShortcut(e, 'encode')}
                    placeholder={encodeDirection === 'encode' ? 'Text to encode as UTF-8…' : 'Base64, Base64URL or Hex to decode…'}
                    className="min-h-[150px] font-code resize-y"
                  />
                  <InputMeta text={encodeInput} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="encode-output">Output</Label>
                    <div className="flex items-center gap-1">
                      <CopyButton value={encodeOutput} />
                      <Button type="button" variant="ghost" size="sm" onClick={() => downloadText(encodeOutput)} disabled={!encodeOutput} className="h-8 gap-1 px-2 text-xs">
                        <Download className="h-3.5 w-3.5" /> Save
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={swapOutputToInput} disabled={!encodeOutput} title="Use output as input and switch direction" className="h-8 gap-1 px-2 text-xs">
                        <ArrowLeftRight className="h-3.5 w-3.5" /> Swap
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    id="encode-output"
                    value={encodeOutput}
                    readOnly
                    placeholder="Result will appear here"
                    className="min-h-[150px] font-code bg-muted/40 break-all resize-y"
                  />
                  <InputMeta text={encodeOutput} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="encode-algorithm">Encoding</Label>
                  <Select value={encodeAlgo} onValueChange={(value) => setEncodeAlgo(value as EncodingAlgorithm)}>
                    <SelectTrigger id="encode-algorithm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ENCODING_ALGORITHMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs leading-relaxed text-muted-foreground">{encodingInfo.description}</p>
                </div>
                <div className="space-y-2">
                  <Label>Direction</Label>
                  <RadioGroup
                    value={encodeDirection}
                    onValueChange={(value) => setEncodeDirection(value as EncodeDirection)}
                    className="grid grid-cols-2 gap-3"
                  >
                    <div className="flex items-center">
                      <RadioGroupItem value="encode" id="do-encode" className="peer" />
                      <Label htmlFor="do-encode" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                        Encode
                      </Label>
                    </div>
                    <div className="flex items-center">
                      <RadioGroupItem value="decode" id="do-decode" className="peer" />
                      <Label htmlFor="do-decode" className="ml-2 flex-1 cursor-pointer rounded-md border border-input px-3 py-2.5 text-center font-medium peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5">
                        Decode
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full gap-2" disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Binary className="h-4 w-4" />}
                {pending ? 'Processing…' : encodeDirection === 'encode' ? 'Encode' : 'Decode'}
              </Button>
            </TabsContent>
          </form>
        </Tabs>

        {/* Shared feedback area */}
        <div className="mt-6 space-y-3" aria-live="polite">
          {response && !response.ok && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Unable to process</AlertTitle>
              <AlertDescription>
                {response.message}
                {response.fieldErrors && (
                  <ul className="mt-1 list-disc pl-4">
                    {Object.values(response.fieldErrors).flat().filter(Boolean).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </AlertDescription>
            </Alert>
          )}

          {response?.ok && response.meta?.hashMatch === true && (
            <Alert className="border-emerald-500/40 bg-emerald-500/10 [&>svg]:text-emerald-600 dark:[&>svg]:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle className="text-emerald-800 dark:text-emerald-200">Digest matches</AlertTitle>
              <AlertDescription className="text-emerald-800/90 dark:text-emerald-200/90">
                Constant-time comparison confirmed an exact match with your expected hash.
              </AlertDescription>
            </Alert>
          )}

          {response?.ok && response.meta?.hashMatch === false && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Digest does not match</AlertTitle>
              <AlertDescription>
                The computed hash differs from the expected value, or the expected value is not valid {hashFormat.toUpperCase()}.
              </AlertDescription>
            </Alert>
          )}

          {response?.ok && response.meta && (
            <div className="rounded-md border bg-muted/40 px-4 py-3 text-xs text-muted-foreground space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">{response.meta.label}</span>
                {response.meta.format && <Badge variant="secondary" className="text-[11px]">{response.meta.format}</Badge>}
                {response.meta.hmacUsed && <Badge variant="outline" className="text-[11px]">Keyed HMAC</Badge>}
              </div>
              {response.meta.note && <p className="leading-relaxed">{response.meta.note}</p>}
            </div>
          )}

          {currentOutput && !response && (
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Result from your last run is still shown.
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={() => {
                setCipherOutput(''); setHashOutput(''); setEncodeOutput('');
              }} className="h-7 text-xs">Dismiss output</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

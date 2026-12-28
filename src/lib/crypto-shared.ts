import { z } from 'zod';

/** Maximum input accepted by the server action (1 MiB of UTF-8 text). */
export const MAX_INPUT_CHARS = 250_000;

export const cipherAlgorithmSchema = z.enum(['aes-gcm', 'aes-cbc', 'vigenere', 'caesar']);
export const hashAlgorithmSchema = z.enum([
  'sha256',
  'sha512',
  'sha3-256',
  'sha3-512',
  'sha384',
  'sha224',
  'ripemd160',
  'sha1',
  'md5',
]);
export const encodingAlgorithmSchema = z.enum(['base64', 'base64url', 'hex']);
export const hashFormatSchema = z.enum(['hex', 'base64']);

const textField = z.string().max(MAX_INPUT_CHARS, { message: 'Input is too large (max 250,000 characters).' });
const secretField = z.string().max(2_000, { message: 'Key is too long (max 2,000 characters).' });

export const cryptoRequestSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('cipher'),
    text: textField,
    algorithm: cipherAlgorithmSchema,
    direction: z.enum(['encrypt', 'decrypt']),
    key: secretField.optional().default(''),
    shift: z.number().int().min(1).max(25).optional(),
  }),
  z.object({
    mode: z.literal('hash'),
    text: textField,
    algorithm: hashAlgorithmSchema,
    outputFormat: hashFormatSchema.default('hex'),
    hmacKey: secretField.optional().default(''),
    expectedHash: z.string().max(1_000).optional().default(''),
  }),
  z.object({
    mode: z.literal('encode'),
    text: textField,
    algorithm: encodingAlgorithmSchema,
    direction: z.enum(['encode', 'decode']),
  }),
]);

export type CipherAlgorithm = z.infer<typeof cipherAlgorithmSchema>;
export type HashAlgorithm = z.infer<typeof hashAlgorithmSchema>;
export type EncodingAlgorithm = z.infer<typeof encodingAlgorithmSchema>;
export type HashFormat = z.infer<typeof hashFormatSchema>;
export type CryptoRequest = z.input<typeof cryptoRequestSchema>;
export type CryptoMode = CryptoRequest['mode'];

export type SecurityStatus = 'recommended' | 'legacy' | 'broken' | 'historical';

export interface CipherAlgorithmInfo {
  value: CipherAlgorithm;
  label: string;
  description: string;
  needsKey: boolean;
  needsShift: boolean;
  security: SecurityStatus;
  keyHint: string;
}

export interface HashAlgorithmInfo {
  value: HashAlgorithm;
  label: string;
  bits: number;
  security: SecurityStatus;
  description: string;
}

export interface EncodingAlgorithmInfo {
  value: EncodingAlgorithm;
  label: string;
  description: string;
}

export const CIPHER_ALGORITHMS: readonly CipherAlgorithmInfo[] = [
  {
    value: 'aes-gcm',
    label: 'AES-256-GCM',
    description:
      'Authenticated encryption. A fresh salt, IV and 256-bit key are derived with PBKDF2-HMAC-SHA256 (600,000 iterations) and packed into a self-contained SKG1 envelope.',
    needsKey: true,
    needsShift: false,
    security: 'recommended',
    keyHint: 'Any passphrase (longer and unique is better). Salt & IV are generated automatically.',
  },
  {
    value: 'aes-cbc',
    label: 'AES-256-CBC (OpenSSL / CryptoJS)',
    description:
      'Interoperable with OpenSSL and CryptoJS passphrase encryption (U2FsdGVkX1…). Unauthenticated and uses legacy MD5 key derivation — prefer AES-256-GCM for new secrets.',
    needsKey: true,
    needsShift: false,
    security: 'legacy',
    keyHint: 'OpenSSL / CryptoJS passphrase. Decryption also auto-detects SKG1 envelopes.',
  },
  {
    value: 'vigenere',
    label: 'Vigenère Cipher',
    description:
      'Classical polyalphabetic substitution with a repeating keyword. Only letters are shifted and only letters consume the key. Not secure for real secrets.',
    needsKey: true,
    needsShift: false,
    security: 'historical',
    keyHint: 'Keyword using English letters A–Z only (no spaces or numbers).',
  },
  {
    value: 'caesar',
    label: 'Caesar Cipher / ROT13',
    description:
      'Shifts every letter by a fixed number (ROT13 is shift 13). Preserves case, punctuation and spaces. Educational only — trivially broken.',
    needsKey: false,
    needsShift: true,
    security: 'historical',
    keyHint: 'No key — choose a shift between 1 and 25.',
  },
];

export const HASH_ALGORITHMS: readonly HashAlgorithmInfo[] = [
  {
    value: 'sha256',
    label: 'SHA-256',
    bits: 256,
    security: 'recommended',
    description: 'SHA-2 family, 256-bit digest. The general-purpose default for integrity and signatures.',
  },
  {
    value: 'sha512',
    label: 'SHA-512',
    bits: 512,
    security: 'recommended',
    description: 'SHA-2 family, 512-bit digest. Often faster than SHA-256 on 64-bit CPUs.',
  },
  {
    value: 'sha3-256',
    label: 'SHA3-256',
    bits: 256,
    security: 'recommended',
    description: 'FIPS 202 sponge-construction SHA-3 (Keccak with NIST padding), independent of SHA-2.',
  },
  {
    value: 'sha3-512',
    label: 'SHA3-512',
    bits: 512,
    security: 'recommended',
    description: 'FIPS 202 SHA-3 with a 512-bit digest.',
  },
  {
    value: 'sha384',
    label: 'SHA-384',
    bits: 384,
    security: 'recommended',
    description: 'Truncated SHA-512 variant with a 384-bit digest.',
  },
  {
    value: 'sha224',
    label: 'SHA-224',
    bits: 224,
    security: 'recommended',
    description: 'Truncated SHA-256 variant with a 224-bit digest.',
  },
  {
    value: 'ripemd160',
    label: 'RIPEMD-160',
    bits: 160,
    security: 'legacy',
    description: '160-bit alternative design; rarely used today outside some legacy protocols.',
  },
  {
    value: 'sha1',
    label: 'SHA-1',
    bits: 160,
    security: 'broken',
    description: 'Practical collision attacks exist (SHAttered). Use only for legacy compatibility.',
  },
  {
    value: 'md5',
    label: 'MD5',
    bits: 128,
    security: 'broken',
    description: 'Trivially collidable. Fine for non-adversarial checksums, never for security.',
  },
];

export const ENCODING_ALGORITHMS: readonly EncodingAlgorithmInfo[] = [
  {
    value: 'base64',
    label: 'Base64',
    description: 'Standard RFC 4648 Base64. Encoding is not encryption — anyone can decode it.',
  },
  {
    value: 'base64url',
    label: 'Base64URL',
    description: 'URL- and filename-safe Base64 (- and _ instead of + and /, no padding).',
  },
  {
    value: 'hex',
    label: 'Hexadecimal',
    description: 'UTF-8 bytes as lowercase hexadecimal pairs. Whitespace is ignored when decoding.',
  },
];

export function getCipherInfo(value: CipherAlgorithm): CipherAlgorithmInfo {
  return CIPHER_ALGORITHMS.find((item) => item.value === value) ?? CIPHER_ALGORITHMS[0];
}

export function getHashInfo(value: HashAlgorithm): HashAlgorithmInfo {
  return HASH_ALGORITHMS.find((item) => item.value === value) ?? HASH_ALGORITHMS[0];
}

export function getEncodingInfo(value: EncodingAlgorithm): EncodingAlgorithmInfo {
  return ENCODING_ALGORITHMS.find((item) => item.value === value) ?? ENCODING_ALGORITHMS[0];
}

export type ResponseField = 'text' | 'key' | 'shift' | 'hmacKey' | 'expectedHash' | 'form';

export interface ResponseMeta {
  label: string;
  note?: string;
  format?: string;
  legacyFormat?: boolean;
  hmacUsed?: boolean;
  hashMatch?: boolean;
  charCount?: number;
  byteCount?: number;
}

export interface CryptoResponse {
  ok: boolean;
  result?: string;
  message?: string;
  fieldErrors?: Partial<Record<ResponseField, string[]>>;
  meta?: ResponseMeta;
}

'use server';

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  getHashes,
  pbkdf2Sync,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import CryptoJS from 'crypto-js';

import {
  cryptoRequestSchema,
  getCipherInfo,
  getEncodingInfo,
  getHashInfo,
  type CryptoResponse,
  type ResponseMeta,
} from '@/lib/crypto-shared';

// OWASP 2023 recommendation for PBKDF2-HMAC-SHA256.
const PBKDF2_ITERATIONS = 600_000;
const MIN_PBKDF2_ITERATIONS = 10_000;
const MAX_PBKDF2_ITERATIONS = 5_000_000;
const SKG1_MAGIC = 'SKG1';
const HEADER_BYTES = 8; // 4-byte magic + 4-byte iteration count
const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MIN_GCM_ENVELOPE_BYTES = HEADER_BYTES + SALT_BYTES + IV_BYTES + TAG_BYTES;

type Ok = (result: string, meta: ResponseMeta) => CryptoResponse;
type Fail = (message: string, fieldErrors?: CryptoResponse['fieldErrors']) => CryptoResponse;

const ok: Ok = (result, meta) => ({ ok: true, result, meta });
const fail: Fail = (message, fieldErrors) => ({ ok: false, message, fieldErrors });

function normalizeBase64(input: string): string | null {
  const cleaned = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) return null;
  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  return padded;
}

function encryptAesGcm(text: string, passphrase: string): string {
  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const derivedKey = pbkdf2Sync(Buffer.from(passphrase, 'utf8'), salt, PBKDF2_ITERATIONS, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', derivedKey, iv);
  const ciphertext = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);

  const header = Buffer.alloc(HEADER_BYTES);
  header.write(SKG1_MAGIC, 0, 'ascii');
  header.writeUInt32BE(PBKDF2_ITERATIONS, 4);

  return Buffer.concat([header, salt, iv, cipher.getAuthTag(), ciphertext]).toString('base64');
}

function decryptAesGcmEnvelope(buffer: Buffer, passphrase: string): CryptoResponse {
  if (buffer.length < MIN_GCM_ENVELOPE_BYTES) {
    return fail('This SKG1 ciphertext is truncated or corrupted.');
  }
  const iterations = buffer.readUInt32BE(4);
  if (iterations < MIN_PBKDF2_ITERATIONS || iterations > MAX_PBKDF2_ITERATIONS) {
    return fail('Unsupported key-derivation parameters in this SKG1 ciphertext.');
  }
  const salt = buffer.subarray(HEADER_BYTES, HEADER_BYTES + SALT_BYTES);
  const iv = buffer.subarray(HEADER_BYTES + SALT_BYTES, HEADER_BYTES + SALT_BYTES + IV_BYTES);
  const tag = buffer.subarray(
    HEADER_BYTES + SALT_BYTES + IV_BYTES,
    MIN_GCM_ENVELOPE_BYTES
  );
  const ciphertext = buffer.subarray(MIN_GCM_ENVELOPE_BYTES);

  try {
    const derivedKey = pbkdf2Sync(Buffer.from(passphrase, 'utf8'), salt, iterations, 32, 'sha256');
    const decipher = createDecipheriv('aes-256-gcm', derivedKey, iv);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    return ok(plaintext, {
      label: 'AES-256-GCM decrypted',
      format: 'SKG1 authenticated envelope',
      note: 'Authentication tag verified — the ciphertext was not tampered with.',
    });
  } catch {
    return fail('Decryption failed: incorrect passphrase or tampered / corrupted ciphertext.');
  }
}

function decryptOpenSslCbc(input: string, passphrase: string): CryptoResponse {
  const normalized = normalizeBase64(input);
  if (!normalized) {
    return fail('Input does not look like valid Base64 ciphertext.');
  }
  try {
    const bytes = CryptoJS.AES.decrypt(normalized, passphrase);
    const plaintext = bytes.toString(CryptoJS.enc.Utf8);
    if (!plaintext) {
      return fail('Decryption failed: incorrect passphrase or corrupted ciphertext.');
    }
    return ok(plaintext, {
      label: 'AES-256-CBC decrypted',
      format: 'OpenSSL / CryptoJS (Salted__)',
      legacyFormat: true,
      note: 'OpenSSL-compatible format has no authentication tag. Prefer AES-256-GCM for new secrets.',
    });
  } catch {
    return fail('Decryption failed: incorrect passphrase, corrupted ciphertext, or invalid UTF-8 plaintext.');
  }
}

/** Accepts both new SKG1 envelopes and legacy OpenSSL/CryptoJS ciphertexts. */
function decryptAes(text: string, passphrase: string): CryptoResponse {
  const normalized = normalizeBase64(text);
  if (!normalized) {
    return fail('Input does not look like valid Base64 ciphertext.');
  }
  const buffer = Buffer.from(normalized, 'base64');
  if (buffer.subarray(0, 4).toString('ascii') === SKG1_MAGIC) {
    return decryptAesGcmEnvelope(buffer, passphrase);
  }
  if (buffer.subarray(0, 8).toString('ascii') === 'Salted__') {
    return decryptOpenSslCbc(text, passphrase);
  }
  return fail('Unrecognized AES ciphertext format. Expected a SalaKey SKG1 envelope or OpenSSL (U2FsdGVkX1…) ciphertext.');
}

function vigenere(text: string, key: string, decrypt: boolean): string {
  const shifts = key.toUpperCase().split('').map((ch) => ch.charCodeAt(0) - 65);
  let keyIndex = 0;
  let result = '';

  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    let shift = 0;
    let inAlphabet = false;
    let base = 0;

    if (code >= 65 && code <= 90) {
      inAlphabet = true;
      base = 65;
    } else if (code >= 97 && code <= 122) {
      inAlphabet = true;
      base = 97;
    }

    if (!inAlphabet) {
      result += text.charAt(i);
      continue;
    }

    shift = shifts[keyIndex % shifts.length];
    keyIndex++;
    const signed = decrypt ? -shift : shift;
    const offset = (((code - base + signed) % 26) + 26) % 26;
    result += String.fromCharCode(base + offset);
  }
  return result;
}

function caesar(text: string, shift: number, decrypt: boolean): string {
  const signed = decrypt ? -shift : shift;
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + signed) % 26 + 26) % 26 + 65);
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + signed) % 26 + 26) % 26 + 97);
    } else {
      result += text.charAt(i);
    }
  }
  return result;
}

function constantTimeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

function decodeStrictUtf8(buffer: Buffer): string | null {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return null;
  }
}

/**
 * Single server action for all crypto operations.
 * Input is validated with Zod because Server Actions are public POST endpoints.
 */
export async function runCryptoTool(input: unknown): Promise<CryptoResponse> {
  const parsed = cryptoRequestSchema.safeParse(input);
  if (!parsed.success) {
    return fail('Please check the highlighted fields.', parsed.error.flatten().fieldErrors as unknown as CryptoResponse['fieldErrors']);
  }

  const data = parsed.data;
  const baseMeta = { charCount: data.text.length, byteCount: Buffer.byteLength(data.text, 'utf8') };

  try {
    if (data.mode === 'cipher') {
      const info = getCipherInfo(data.algorithm);
      const key = data.key.trim();

      if (info.needsKey && !key) {
        return fail('A secret key is required for this algorithm.', { key: ['Enter a key or generate one.'] });
      }
      if (data.algorithm === 'vigenere' && !/^[A-Za-z]+$/.test(key)) {
        return fail('The Vigenère key must contain only English letters.', {
          key: ['Use letters A–Z only (no spaces, numbers or symbols).'],
        });
      }

      let result: string;
      let note: string | undefined;
      let format: string | undefined;
      let legacyFormat: boolean | undefined;

      switch (data.algorithm) {
        case 'aes-gcm':
          if (data.direction === 'encrypt') {
            result = encryptAesGcm(data.text, key);
            format = 'Base64 · SKG1 authenticated envelope';
            note = 'Contains a random 16-byte salt, 12-byte IV and 16-byte authentication tag. Keep the entire string to decrypt.';
          } else {
            const decrypted = decryptAes(data.text, key);
            if (!decrypted.ok) return decrypted;
            return {
              ...decrypted,
              meta: { ...decrypted.meta, ...baseMeta, label: decrypted.meta?.label ?? `${info.label} decrypted` },
            };
          }
          break;
        case 'aes-cbc':
          if (data.direction === 'encrypt') {
            result = CryptoJS.AES.encrypt(data.text, key).toString();
            legacyFormat = true;
            format = 'Base64 · OpenSSL / CryptoJS (Salted__)';
            note = 'Interoperable with OpenSSL and CryptoJS. Unauthenticated — prefer AES-256-GCM for new secrets.';
          } else {
            const decrypted = decryptAes(data.text, key);
            if (!decrypted.ok) return decrypted;
            return {
              ...decrypted,
              meta: { ...decrypted.meta, ...baseMeta, label: decrypted.meta?.label ?? `${info.label} decrypted` },
            };
          }
          break;
        case 'vigenere':
          result = vigenere(data.text, key, data.direction === 'decrypt');
          format = 'Plain alphabetic text';
          note = 'Only A–Z letters are shifted; spaces and punctuation are preserved without consuming the key.';
          break;
        case 'caesar': {
          const shift = data.shift ?? 3;
          result = caesar(data.text, shift, data.direction === 'decrypt');
          format = 'Plain alphabetic text';
          note = `Shift ${shift}${shift === 13 ? ' (ROT13)' : ''} applied to A–Z letters only.`;
          break;
        }
      }

      return ok(result, {
        label: `${info.label} ${data.direction === 'encrypt' ? 'encrypted' : 'decrypted'}`,
        format,
        note,
        legacyFormat,
        ...baseMeta,
      });
    }

    if (data.mode === 'hash') {
      const info = getHashInfo(data.algorithm);
      if (!getHashes().some((name) => name.toLowerCase() === data.algorithm)) {
        return fail(`This runtime does not support ${info.label}.`);
      }

      const hmacKey = data.hmacKey.trim();
      const digest = hmacKey
        ? createHmac(data.algorithm, Buffer.from(hmacKey, 'utf8'))
        : createHash(data.algorithm);
      digest.update(data.text, 'utf8');
      const result = digest.digest(data.outputFormat);

      let hashMatch: boolean | undefined;
      const expected = data.expectedHash.replace(/\s+/g, '');
      if (expected) {
        if (data.outputFormat === 'hex') {
          const valid = /^[0-9a-f]+$/i.test(expected);
          hashMatch = valid
            ? constantTimeEqual(Buffer.from(result, 'hex'), Buffer.from(expected.toLowerCase(), 'hex'))
            : false;
        } else {
          const valid = normalizeBase64(expected) !== null;
          hashMatch = valid
            ? constantTimeEqual(Buffer.from(result, 'base64'), Buffer.from(expected, 'base64'))
            : false;
        }
      }

      return ok(result, {
        label: `${hmacKey ? 'HMAC-' : ''}${info.label} digest`,
        format: data.outputFormat === 'hex' ? 'Hexadecimal' : 'Base64',
        hmacUsed: Boolean(hmacKey),
        hashMatch,
        note: hmacKey
          ? 'Keyed HMAC verifies both data integrity and authenticity (when the key is kept secret).'
          : info.security === 'broken'
            ? 'This algorithm has known collision attacks. Use SHA-256, SHA-512 or SHA3-256 for security.'
            : undefined,
        ...baseMeta,
      });
    }

    const info = getEncodingInfo(data.algorithm);
    let result: string;

    if (data.direction === 'encode') {
      const encoding = data.algorithm === 'hex' ? 'hex' : data.algorithm === 'base64url' ? 'base64url' : 'base64';
      result = Buffer.from(data.text, 'utf8').toString(encoding);
    } else if (data.algorithm === 'base64') {
      const normalized = normalizeBase64(data.text);
      if (!normalized) return fail('Input is not valid Base64.', { text: ['Check for invalid characters.'] });
      const decoded = decodeStrictUtf8(Buffer.from(normalized, 'base64'));
      if (decoded === null) return fail('Decoded bytes are not valid UTF-8 text.');
      result = decoded;
    } else if (data.algorithm === 'base64url') {
      const cleaned = data.text.replace(/\s+/g, '');
      if (!/^[A-Za-z0-9_-]+={0,2}$/.test(cleaned)) {
        return fail('Input is not valid Base64URL.', { text: ['Use only A–Z, a–z, 0–9, - and _.'] });
      }
      const decoded = decodeStrictUtf8(Buffer.from(cleaned, 'base64url'));
      if (decoded === null) return fail('Decoded bytes are not valid UTF-8 text.');
      result = decoded;
    } else {
      const cleaned = data.text.replace(/\s+/g, '').replace(/0x/gi, '');
      if (cleaned.length % 2 !== 0 || !/^[0-9a-f]*$/i.test(cleaned)) {
        return fail('Input is not valid hexadecimal.', { text: ['Use an even number of hex digits (0–9, A–F).'] });
      }
      const decoded = decodeStrictUtf8(Buffer.from(cleaned, 'hex'));
      if (decoded === null) return fail('Decoded bytes are not valid UTF-8 text.');
      result = decoded;
    }

    return ok(result, {
      label: `${info.label} ${data.direction === 'encode' ? 'encoded' : 'decoded'}`,
      format: 'UTF-8 text',
      note: data.direction === 'encode' ? 'Encoding is not encryption — anyone can reverse it.' : undefined,
      ...baseMeta,
    });
  } catch {
    return fail('An unexpected error occurred while processing this request.');
  }
}

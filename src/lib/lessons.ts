import type { SecurityStatus } from '@/lib/crypto-shared';

export type LessonCategory = 'authenticated' | 'legacy' | 'classical' | 'hash' | 'mac' | 'encoding';
export type VisualKind = 'caesar' | 'vigenere' | 'aes-gcm' | 'aes-cbc' | 'sha256' | 'sha3' | 'hmac' | 'base64';

export interface LessonStep {
  title: string;
  detail: string;
}

export interface LessonQuizQuestion {
  question: string;
  options: [string, string, string];
  answer: number;
  explanation: string;
}

export interface Lesson {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  category: LessonCategory;
  status: SecurityStatus;
  year: string;
  origin: string;
  inventor: string;
  visual: VisualKind;
  toolHref: string;
  extraLink?: { label: string; href: string };
  intro: string;
  history: string[];
  howItWorks: LessonStep[];
  workedExample: {
    title: string;
    lines: { label: string; value: string }[];
    note?: string;
  };
  advantages: string[];
  flaws: string[];
  attacks: string[];
  usedToday: string[];
  verdict: string;
  quiz: LessonQuizQuestion[];
  related: string[];
}

export const LESSON_CATEGORIES: Record<LessonCategory, { label: string; description: string }> = {
  authenticated: { label: 'Authenticated encryption', description: 'Confidentiality + tamper detection' },
  legacy: { label: 'Legacy encryption', description: 'Interoperability, not new secrets' },
  classical: { label: 'Classical ciphers', description: 'History & hands-on cryptanalysis' },
  hash: { label: 'Hash functions', description: 'One-way fingerprints & integrity' },
  mac: { label: 'Message authentication', description: 'Keyed integrity proofs' },
  encoding: { label: 'Encodings', description: 'Text-safe representation, not secrecy' },
};

export const LEARNING_PATHS = [
  {
    title: 'Foundations & cryptanalysis',
    description: 'Start with the classics, learn why they fall, and see what replaces them.',
    slugs: ['caesar', 'vigenere', 'base64'],
  },
  {
    title: 'Protect a real secret',
    description: 'Derive keys, encrypt with authentication, and recognise legacy formats.',
    slugs: ['aes-gcm', 'aes-cbc', 'hmac'],
  },
  {
    title: 'Fingerprints & integrity',
    description: 'Compare the SHA-2 and SHA-3 families and keyed checksums.',
    slugs: ['sha256', 'sha3'],
  },
] as const;

export const LESSONS: readonly Lesson[] = [
  {
    slug: 'aes-gcm',
    name: 'AES-256-GCM',
    shortName: 'AES-GCM',
    tagline: 'Authenticated encryption — the modern default',
    category: 'authenticated',
    status: 'recommended',
    year: 'AES: 2001 · GCM: 2007',
    origin: 'Belgium / United States (NIST)',
    inventor: 'Joan Daemen & Vincent Rijmen (Rijndael); John Viega & David McGrew (GCM)',
    visual: 'aes-gcm',
    toolHref: '/?tab=cipher&algo=aes-gcm&direction=encrypt',
    intro:
      'AES-256-GCM encrypts your message and simultaneously proves it was not altered. It is the algorithm SalaKey recommends for new secrets, wrapped in a self-contained SKG1 envelope that carries everything needed to decrypt it later.',
    history: [
      'In 1997 NIST launched a public competition to replace the aging DES block cipher. The Belgian design Rijndael, created by Joan Daemen and Vincent Rijmen, won and became the Advanced Encryption Standard (AES) in FIPS 197, published on 26 November 2001. AES uses 128-bit blocks with 128-, 192- or 256-bit keys and 10, 12 or 14 rounds respectively.',
      'AES by itself is only a block cipher: a mode of operation decides how messages of arbitrary length are processed. Counter (CTR) mode turns it into a stream-like cipher; John Viega and David McGrew combined CTR with a polynomial authenticator called GHASH into Galois/Counter Mode (GCM), standardised in NIST SP 800-38D in December 2007. GCM is fast on modern CPUs (which have dedicated AES-NI and CLMUL instructions) and produces a 128-bit authentication tag alongside the ciphertext.',
      'Because people type passphrases, not 256-bit random keys, SalaKey derives the key with PBKDF2-HMAC-SHA256 (600,000 iterations, OWASP 2023 guidance) using a fresh 16-byte salt, and generates a fresh 12-byte IV for every encryption. The iteration count, salt, IV, auth tag and ciphertext are packed into one Base64 string with the magic header "SKG1".',
    ],
    howItWorks: [
      { title: 'Generate fresh randomness', detail: 'A new 16-byte salt and a new 12-byte IV are produced with a cryptographically secure random generator for every message.' },
      { title: 'Stretch the passphrase', detail: 'PBKDF2-HMAC-SHA256 runs 600,000 iterations over the passphrase and salt to derive a 256-bit AES key, making brute-force guessing expensive.' },
      { title: 'Encrypt in CTR mode', detail: 'The IV plus a counter is encrypted with AES-256 to form a keystream, which is XORed with the UTF-8 plaintext to produce ciphertext.' },
      { title: 'Compute the authentication tag', detail: 'GHASH processes the ciphertext and associated data over a Galois field; the result is combined with the encrypted IV to create a 16-byte tag.' },
      { title: 'Pack the SKG1 envelope', detail: 'Magic "SKG1", 4-byte iteration count, salt, IV, tag and ciphertext are concatenated and Base64-encoded into a single copyable string.' },
      { title: 'Verify before decrypting', detail: 'Decryption re-derives the key, recomputes the tag and uses timingSafeEqual. A wrong passphrase or any flipped bit is rejected without releasing plaintext.' },
    ],
    workedExample: {
      title: 'Verified sample from SalaKey',
      lines: [
        { label: 'Passphrase', value: 'correct-horse-battery-staple' },
        { label: 'Plaintext', value: 'Meet me at the old bridge at midnight. Bring the blue notebook.' },
        { label: 'SKG1 envelope (Base64)', value: 'U0tHMQAJJ8C1RFM+JYpOTtZpOLWmbbPSrZXbrIroYq9BLagPw6uP9vWj0hyN6OUGAIS8KS1B/GkF6vleKb8scxCgdZ1bC+dWjYaBFiH5nQBydloNtnIpW+2DCNk3txUu7I7tdl3d6mIrSrY1uxvaIqFYXw==' },
        { label: 'Result of flipping 1 ciphertext bit', value: 'Decryption fails: authentication tag mismatch' },
      ],
      note: '"U0tHMQ" at the start is Base64 for the four ASCII bytes "SKG1". Every encryption produces different bytes because the salt and IV are random.',
    },
    advantages: [
      'Authenticated: detects tampering and wrong passphrases before plaintext is released.',
      'Fast on modern hardware thanks to AES-NI and CLMUL CPU instructions.',
      'Self-contained envelope: salt, IV and KDF cost travel with the ciphertext.',
      'Supports additional authenticated data (AAD) to bind context without encrypting it.',
    ],
    flaws: [
      'Reusing the same key and IV/nonce is catastrophic: it leaks a keystream XOR and breaks authentication.',
      'Passphrase strength is still the weakest link — PBKDF2 slows guessing but cannot rescue a trivial password.',
      'PBKDF2 is memory-light; Argon2id is the stronger modern choice for password hashing/key derivation.',
      'GCM tags are 128 bits by default; very large multi-message systems must manage nonce uniqueness carefully.',
    ],
    attacks: [
      'Nonce reuse / key recovery: with two ciphertexts under the same (key, nonce), an attacker can recover the GHASH authentication key and forge tags.',
      'Forbidden attack (Joux): exploits repeated nonces to forge authenticated messages.',
      'Offline dictionary attacks on weak passphrases: the salt prevents precomputation but does not stop guessing.',
    ],
    usedToday: [
      'TLS 1.3 (AES_128_GCM_SHA256, AES_256_GCM_SHA384) — the backbone of HTTPS.',
      'SSH, IPsec, WireGuard (ChaCha20-Poly1305 instead of GCM, but same AEAD idea), QUIC.',
      'Cloud storage encryption (AWS KMS, Google Cloud KMS), Apple iCloud/Keychain and password managers.',
      'JWT / JWE (A256GCM) and modern messaging apps.',
    ],
    verdict: 'Use AES-256-GCM for new single-message encryption. Keep salt/IV unique, use a long unique passphrase, and never reuse a key+IV pair.',
    quiz: [
      {
        question: 'What does the 16-byte authentication tag in AES-GCM protect against?',
        options: ['It compresses the ciphertext', 'It detects tampering and wrong keys', 'It replaces the salt'],
        answer: 1,
        explanation: 'The GHASH-based tag verifies integrity and authenticity; any modification of ciphertext or wrong key fails verification.',
      },
      {
        question: 'Why does SalaKey store the PBKDF2 iteration count inside the SKG1 envelope?',
        options: ['To encrypt the IV', 'So old ciphertexts stay decryptable when the default iteration count increases', 'To make ciphertext shorter'],
        answer: 1,
        explanation: 'Decryption reads the stored iteration count (10,000–5,000,000 accepted), keeping old envelopes readable as recommendations evolve.',
      },
      {
        question: 'Which condition is catastrophic for AES-GCM?',
        options: ['Using a long passphrase', 'Reusing the same key and IV/nonce', 'Encoding output in Base64'],
        answer: 1,
        explanation: 'Nonce reuse under the same key leaks XOR of plaintexts and can expose the GHASH key, allowing tag forgery.',
      },
    ],
    related: ['aes-cbc', 'pbkdf2-note', 'hmac'],
  },
  {
    slug: 'aes-cbc',
    name: 'AES-256-CBC',
    shortName: 'AES-CBC',
    tagline: 'The legacy workhorse — confidential, but unauthenticated',
    category: 'legacy',
    status: 'legacy',
    year: 'CBC: 1980 · OpenSSL format: 1990s',
    origin: 'United States (NIST / FIPS 81)',
    inventor: 'Cipher Block Chaining developed at IBM (1970s); standardised by NIST',
    visual: 'aes-cbc',
    toolHref: '/?tab=cipher&algo=aes-cbc&direction=encrypt',
    extraLink: { label: 'Compare in Frequency Analysis', href: '/analysis' },
    intro:
      'Cipher Block Chaining was the default block-cipher mode for decades. SalaKey supports OpenSSL / CryptoJS-compatible CBC so you can still open older U2FsdGVkX1… ciphertexts — but it should not be chosen for new secrets.',
    history: [
      'Cipher Block Chaining (CBC) was described by IBM researchers in the 1970s and standardised in FIPS 81 (1980). Unlike Electronic Codebook (ECB), where identical plaintext blocks produce identical ciphertext blocks (the famous "ECB penguin"), CBC XORs each plaintext block with the previous ciphertext block before encryption, using a random initialisation vector (IV) for the first block.',
      'OpenSSL adopted a text-oriented "Salted__" format using EVP_BytesToKey with MD5 and a single iteration — the same format CryptoJS produces with CryptoJS.AES.encrypt(). It is convenient for interoperability but weak against modern password-guessing and offers no message authentication.',
      'TLS 1.3 (2018) removed CBC cipher suites entirely after a series of practical attacks including BEAST (2011), Lucky Thirteen (2013) and padding-oracle variants. Today CBC survives mainly in legacy files, older TLS connections and interoperability with tools like OpenSSL.',
    ],
    howItWorks: [
      { title: 'Pad the plaintext', detail: 'Messages are split into 16-byte (128-bit) blocks. PKCS#7 padding fills the final block so its length is always a multiple of 16 bytes.' },
      { title: 'XOR with the IV', detail: 'The first plaintext block P₁ is XORed with a random 16-byte IV: X₁ = P₁ ⊕ IV.' },
      { title: 'Encrypt block one', detail: 'AES encrypts X₁ with the 256-bit key to produce C₁ = AES_K(P₁ ⊕ IV).' },
      { title: 'Chain the previous block', detail: 'Each later block is XORed with the previous ciphertext: Cᵢ = AES_K(Pᵢ ⊕ Cᵢ₋₁). The IV is prepended to the output.' },
      { title: 'Decrypt and unpad', detail: 'Decryption reverses the chain: Pᵢ = AES⁻¹_K(Cᵢ) ⊕ Cᵢ₋₁, then strips PKCS#7 padding.' },
    ],
    workedExample: {
      title: 'OpenSSL / CryptoJS sample from SalaKey',
      lines: [
        { label: 'Passphrase', value: 'correct-horse-battery-staple' },
        { label: 'Plaintext', value: 'Meet me at the old bridge at midnight. Bring the blue notebook.' },
        { label: 'Ciphertext (Base64, "Salted__")', value: 'U2FsdGVkX18reQUGwdKDZ4lpl3Ui7Pbmxo49blPiymLrGBQ2qN6xR/K8++mtseBCSP2IyEUsdsKggNoieCgibuXutIhiqUD5i5L5L97wtTE=' },
        { label: 'Result of flipping 1 ciphertext bit', value: 'Corrupts one plaintext block and the same byte position in the next — with no authentication error!' },
      ],
      note: '"U2FsdGVkX1" is Base64 for the ASCII prefix "Salted__", followed by an 8-byte OpenSSL salt. SalaKey auto-detects both SKG1 and Salted__ formats when decrypting.',
    },
    advantages: [
      'Hides repeated plaintext patterns (unlike ECB) when the IV is random.',
      'Widely supported in older tools, libraries and file formats.',
      'Simple to implement on top of any block cipher.',
    ],
    flaws: [
      'No integrity or authentication: an attacker can flip bits and corrupt plaintext undetected.',
      'Padding errors can leak information through padding-oracle attacks if an application reveals distinct error messages.',
      'OpenSSL/CryptoJS EVP_BytesToKey uses MD5 with one iteration — extremely fast to brute-force passphrases.',
      'Sequential chaining prevents parallel encryption of blocks (decryption can be parallelised).',
    ],
    attacks: [
      'Padding oracle (Vaudenay, 2002): repeated crafted queries reveal plaintext one byte at a time when padding validity is leaked.',
      'BEAST (2011): exploited predictable IVs in TLS 1.0/1.1 CBC to recover plaintext.',
      'Lucky Thirteen (2013): timing side channel in TLS CBC padding verification.',
      'Bit-flipping / malleability: modifying Cᵢ predictably changes Pᵢ₊₁ at the same byte position.',
    ],
    usedToday: [
      'Legacy OpenSSL-encrypted files and older backup tools.',
      'Older TLS 1.0–1.2 cipher suites and IPsec configurations (phasing out).',
      'Interoperability with CryptoJS / OpenSSL `openssl enc -aes-256-cbc`.',
    ],
    verdict: 'Use only to decrypt or interoperate with existing CBC data. For anything new, choose AES-256-GCM (or another AEAD such as ChaCha20-Poly1305).',
    quiz: [
      {
        question: 'Why is CBC considered malleable?',
        options: ['It uses 128-bit blocks', 'Flipping a bit in one ciphertext block predictably alters the next plaintext block', 'It cannot encrypt long messages'],
        answer: 1,
        explanation: 'Because Pᵢ₊₁ = AES⁻¹(Cᵢ₊₁) ⊕ Cᵢ, changing Cᵢ changes the same byte position in Pᵢ₊₁ without any integrity check.',
      },
      {
        question: 'What do the first bytes "U2FsdGVkX1" signal in a Base64 ciphertext?',
        options: ['The SKG1 envelope', 'The OpenSSL / CryptoJS "Salted__" prefix', 'A SHA-256 digest'],
        answer: 1,
        explanation: 'Base64-decoding "U2FsdGVkX1" gives the ASCII bytes "Salted__", the OpenSSL-compatible CBC format.',
      },
      {
        question: 'Which attack exploits leaked padding-validation errors in CBC?',
        options: ['Padding oracle', 'Index of Coincidence', 'Birthday collision on SHA-256'],
        answer: 0,
        explanation: 'A padding oracle reveals whether decrypted padding is valid, letting an attacker recover plaintext byte by byte.',
      },
    ],
    related: ['aes-gcm', 'sha256', 'hmac'],
  },
  {
    slug: 'vigenere',
    name: 'Vigenère Cipher',
    shortName: 'Vigenère',
    tagline: 'Polyalphabetic substitution — "the unbreakable cipher" that was broken',
    category: 'classical',
    status: 'historical',
    year: '1553 / 1586',
    origin: 'Italy / France (Renaissance)',
    inventor: 'Giovanni Battista Bellaso (repeating-key tableau, 1553); Blaise de Vigenère (autokey, 1586)',
    visual: 'vigenere',
    toolHref: '/?tab=cipher&algo=vigenere&direction=encrypt&key=LEMON&text=ATTACKATDAWN',
    extraLink: { label: 'Crack it with Frequency Analysis', href: '/analysis' },
    intro:
      'The Vigenère cipher hides letter frequencies by rotating through several Caesar alphabets using a keyword. For three centuries it was believed unbreakable — until Babbage and Kasiski turned its repeating key into a fingerprint.',
    history: [
      'Leon Battista Alberti described a polyalphabetic disk around 1467, and Giovanni Battista Bellaso published the repeating-key cipher table in 1553. Blaise de Vigenère published a stronger autokey variant in 1586, and the simpler repeating-key tableau eventually came to bear his name. It was nicknamed le chiffrage indéchiffrable ("the indecipherable cipher").',
      'The spell broke in the 19th century. Charles Babbage independently found a statistical attack around 1854 (not published at the time), and Prussian major Friedrich Kasiski published the first general method in 1863: look for repeated ciphertext sequences, measure the distances between them, and infer the keyword length from their common divisors.',
      'Once the key length is known, the ciphertext can be split into that many columns; each column is a simple Caesar cipher whose letter frequencies reveal its shift. William Friedman formalised the same insight in the 1920s with the Index of Coincidence. A truly random, non-repeating key as long as the message (a one-time pad) is provably secure — but the repeating-key Vigenère is not.',
    ],
    howItWorks: [
      { title: 'Choose a keyword', detail: 'SalaKey accepts English letters A–Z only. Each letter maps to a shift: A = 0, B = 1, …, L = 11, E = 4, M = 12, O = 14, N = 13.' },
      { title: 'Repeat the keyword', detail: 'Write the keyword repeatedly above the plaintext, aligned to letters only. Spaces and punctuation are preserved without consuming a key letter.' },
      { title: 'Look up or add the shift', detail: 'For each plaintext letter P and key letter K: C = (P + shift(K)) mod 26. This is the row K, column P cell of the 26×26 tabula recta.' },
      { title: 'Emit ciphertext', detail: 'String the resulting letters together. Decryption subtracts the shift: P = (C − shift(K)) mod 26.' },
    ],
    workedExample: {
      title: 'Classic verified vector',
      lines: [
        { label: 'Plaintext', value: 'ATTACKATDAWN' },
        { label: 'Keyword', value: 'LEMONLEMONLE' },
        { label: 'Shifts', value: '11, 4, 12, 14, 13, 11, 4, 12, 14, 13, 11, 4' },
        { label: 'Ciphertext', value: 'LXFOPVEFRNHR' },
      ],
      note: 'Check the first letter: A (0) + L (11) = L (11). Second: T (19) + E (4) = 23 = X. The letter-frequency spikes of English are flattened, which is why it fooled cryptanalysts for centuries.',
    },
    advantages: [
      'Much stronger than monoalphabetic substitution: identical plaintext letters usually encrypt differently.',
      'Simple to perform by hand with a tableau or cipher disk — ideal for learning cryptanalysis.',
      'Demonstrates the crucial difference between a repeating key and a true one-time pad.',
    ],
    flaws: [
      'The repeating key leaves statistical structure in the ciphertext.',
      'Short keywords produce many repeated shifts, which frequency analysis and Index of Coincidence expose.',
      'No integrity, no authentication, and trivially broken with modern computing.',
      'Knowing or guessing even a few key letters can expose the rest of a short keyword.',
    ],
    attacks: [
      'Kasiski examination: spacings between repeated ciphertext n-grams reveal the keyword length.',
      'Index of Coincidence: average IC of columns peaks at the true key length (English ≈ 0.067, random ≈ 0.038).',
      'Chi-squared frequency fitting: rank Caesar shifts per column to recover each key letter.',
      'Known-plaintext attack: subtracting plaintext from ciphertext directly reveals the repeating key.',
    ],
    usedToday: [
      'No real security use — strictly education, puzzles, CTFs and historical study.',
      'Conceptual ancestor of stream ciphers and XOR-keyed ciphers (which use a pseudorandom keystream instead of a short repeated word).',
      'SalaKey’s /analysis workbench implements Kasiski and periodic IC to demonstrate the break.',
    ],
    verdict: 'Learn it, break it, then move on. Never use Vigenère for real secrets; for authenticated encryption use AES-256-GCM.',
    quiz: [
      {
        question: 'In SalaKey’s Vigenère implementation, what advances the keyword?',
        options: ['Every character including spaces', 'Only letters A–Z', 'Only vowels'],
        answer: 1,
        explanation: 'Only letters are shifted and only letters consume a keyword position; spaces and punctuation pass through unchanged.',
      },
      {
        question: 'Which discovery broke the repeating-key Vigenère cipher?',
        options: ['Quantum computers', 'Kasiski examination and Index of Coincidence', 'AES-NI instructions'],
        answer: 1,
        explanation: 'Repeated ciphertext segments and periodic frequency patterns reveal the keyword length, reducing it to separate Caesar ciphers.',
      },
      {
        question: 'What makes a one-time pad secure where Vigenère fails?',
        options: ['A longer alphabet', 'A truly random key at least as long as the message, never reused', 'Using Base64 output'],
        answer: 1,
        explanation: 'A non-repeating random key of message length gives perfect secrecy; Vigenère’s short repeating key leaks statistical structure.',
      },
    ],
    related: ['caesar', 'aes-gcm', 'base64'],
  },
  {
    slug: 'caesar',
    name: 'Caesar Cipher / ROT13',
    shortName: 'Caesar',
    tagline: 'The oldest famous cipher — a single alphabet shift',
    category: 'classical',
    status: 'historical',
    year: 'c. 50–58 BCE',
    origin: 'Ancient Rome',
    inventor: 'Julius Caesar (recorded by Suetonius)',
    visual: 'caesar',
    toolHref: '/?tab=cipher&algo=caesar&direction=decrypt&shift=3&text=KHOOR%20ZRUOG',
    extraLink: { label: 'Rank all shifts in Analysis', href: '/analysis' },
    intro:
      'Caesar replaced each letter with the letter a fixed number of places down the alphabet. It is the simplest substitution cipher, the foundation for understanding Vigenère, and completely insecure by modern standards.',
    history: [
      'The Roman biographer Suetonius (c. 69–122 CE) recorded that Julius Caesar used a shift of three letters to conceal military dispatches during the Gallic Wars, writing to his generals with the plain alphabet replaced by one shifted by three. The "Caesar shift" now refers to any fixed offset from 1 to 25.',
      'For a thousand years Caesar and other monoalphabetic substitutions were considered clever enough for diplomacy and private correspondence. In 9th-century Baghdad, the mathematician and philosopher Al-Kindi wrote A Manuscript on Deciphering Cryptographic Messages, introducing frequency analysis: because English (or Arabic, or Latin) letters occur at predictable rates, matching the most common ciphertext letter to "E" instantly reveals the shift.',
      'ROT13 is the modern shift-13 variant — because 13 is half of 26, applying it twice restores the original text. It became a Usenet convention in the 1980s for hiding spoilers and puzzle answers, explicitly not for secrecy.',
    ],
    howItWorks: [
      { title: 'Pick a shift (1–25)', detail: 'The key is a single integer n. Caesar himself used n = 3; ROT13 uses n = 13.' },
      { title: 'Wrap the alphabet', detail: 'Treat letters as numbers A = 0 … Z = 25 on a ring: C = (P + n) mod 26 for encryption, P = (C − n) mod 26 for decryption.' },
      { title: 'Preserve everything else', detail: 'Case, spaces, digits and punctuation are left untouched; only A–Z letters move.' },
      { title: 'Break by frequency or brute force', detail: 'There are only 25 possible shifts. Try them all and pick the one whose letter frequencies look like English — or compare chi-squared against English.' },
    ],
    workedExample: {
      title: 'Caesar with shift 3',
      lines: [
        { label: 'Plaintext', value: 'HELLO WORLD' },
        { label: 'Alphabet', value: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
        { label: 'Shifted by 3', value: 'DEFGHIJKLMNOPQRSTUVWXYZABC' },
        { label: 'Ciphertext', value: 'KHOOR ZRUOG' },
      ],
      note: 'H → K, E → H, L → O, O → R; the space stays put. Because the mapping never changes, "E" always becomes the same letter, preserving the English frequency profile.',
    },
    advantages: [
      'Zero infrastructure: no software, no key exchange table, just an agreed number.',
      'Perfect illustration of modular arithmetic and substitution.',
      'ROT13 is still handy for obfuscating spoilers from a casual glance.',
    ],
    flaws: [
      'Only 25 keys — brute force takes microseconds.',
      'Preserves letter frequencies and word shapes, so frequency analysis breaks it instantly.',
      'Provides no authentication, no integrity and no protection against known plaintext.',
      'Short words and repeated letters leak the shift by inspection.',
    ],
    attacks: [
      'Exhaustive key search over 25 shifts with chi-squared scoring against English frequencies.',
      'Frequency analysis: map the most common ciphertext letter (often the image of E/T/A) back to English.',
      'Pattern matching on short words ("THE", "AND") and apostrophes.',
    ],
    usedToday: [
      'Historical curiosity, classroom introduction to cryptography and CTF warm-up puzzles.',
      'ROT13 on Usenet, mailing lists and forums to hide spoilers or puzzle solutions.',
      'Not used anywhere for real confidentiality.',
    ],
    verdict: 'Use Caesar only to learn the mechanics of substitution and frequency analysis. Then step up to Vigenère and finally AES-256-GCM.',
    quiz: [
      {
        question: 'How many distinct non-trivial shifts does the Caesar cipher have for A–Z?',
        options: ['26', '25', '676'],
        answer: 1,
        explanation: 'Shifts 1 through 25 change the text; shift 26 (or 0) is the identity.',
      },
      {
        question: 'Why does frequency analysis break Caesar easily?',
        options: ['It uses a 256-bit key', 'The shift is constant, so English letter-frequency peaks survive unchanged', 'It encrypts spaces as letters'],
        answer: 1,
        explanation: 'A monoalphabetic shift merely relabels letters, so the relative frequencies of E, T, A, etc. remain visible.',
      },
      {
        question: 'Why is ROT13 its own inverse?',
        options: ['Because 13 + 13 = 26, a full wrap of the alphabet', 'Because it only shifts vowels', 'Because it uses a keyword'],
        answer: 0,
        explanation: 'Applying a shift of 13 twice gives 26 ≡ 0 (mod 26), restoring the original letters.',
      },
    ],
    related: ['vigenere', 'aes-gcm', 'base64'],
  },
  {
    slug: 'sha256',
    name: 'SHA-256 & SHA-2',
    shortName: 'SHA-256',
    tagline: 'The world’s default cryptographic hash function',
    category: 'hash',
    status: 'recommended',
    year: '2002',
    origin: 'United States (NSA / NIST FIPS 180-2)',
    inventor: 'Designed by the NSA; published by NIST',
    visual: 'sha256',
    toolHref: '/?tab=hash&algo=sha256',
    intro:
      'SHA-256 turns any input into a fixed 256-bit fingerprint. It is one-way, deterministic and avalanche-prone: change one letter and roughly half the output bits flip. It is a hash, not encryption — there is no key and no decryption.',
    history: [
      'After SHA-0 (1993) and SHA-1 (1995) showed weaknesses, NIST published the SHA-2 family in FIPS 180-2 in August 2002: SHA-256, SHA-384 and SHA-512, with SHA-224 added in 2004. The designs came from the NSA and share the Merkle–Damgård construction built on the Davies–Meyer compression function.',
      'SHA-256 processes 512-bit blocks through 64 rounds of bitwise rotations, shifts and additions using 64 fixed round constants. No practical collision or preimage attack against full SHA-256 is known, and it became the default hash for digital signatures, TLS certificates, Bitcoin proof-of-work, Git object IDs and software package verification.',
      'One structural caveat of Merkle–Damgård hashes is length extension: knowing H(message) and its length lets an attacker compute H(message ‖ padding ‖ suffix) without knowing the message. That is why secrets must not be authenticated by naked H(secret ‖ message) — use HMAC instead.',
    ],
    howItWorks: [
      { title: 'Pad to a multiple of 512 bits', detail: 'Append a single 1 bit, enough 0 bits, and a 64-bit big-endian length of the original message.' },
      { title: 'Initialise eight 32-bit words', detail: 'Start with eight fixed constants h₀…h₇ (the fractional parts of the square roots of the first eight primes).' },
      { title: 'Build the message schedule', detail: 'Split each 512-bit chunk into sixteen 32-bit words and expand them into 64 words W₀…W₆₃ using rotations and shifts.' },
      { title: 'Run 64 compression rounds', detail: 'Mix working variables a…h with Wₜ and constant Kₜ using Ch, Maj, Σ0, Σ1 and σ0, σ1 functions, then add the result to the chaining state.' },
      { title: 'Output the 256-bit digest', detail: 'Concatenate the final eight 32-bit words and encode as 64 hex characters (or 44 Base64 characters).' },
    ],
    workedExample: {
      title: 'Verified avalanche effect',
      lines: [
        { label: 'SHA-256("Hello World")', value: 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e' },
        { label: 'SHA-256("Hello worlD")', value: 'd6572abfe9c72a7d080b72c18b34dadc7588efebfe7e42372a667e5d7818e016' },
        { label: 'Bits changed by capitalising one letter', value: '121 of 256 bits (~47%)' },
      ],
      note: 'A one-character change scrambles nearly half the digest. SalaKey also verifies digests in constant time using crypto.timingSafeEqual.',
    },
    advantages: [
      'Strong collision, preimage and second-preimage resistance after 20+ years of public cryptanalysis.',
      'Fast in both hardware and software; SHA-512 is often faster on 64-bit CPUs.',
      'Ubiquitous standardisation (FIPS 180-4, RFC 6234) with broad library support.',
      'Fixed-size output makes fingerprints, commitments and Merkle trees practical.',
    ],
    flaws: [
      'Merkle–Damgård construction permits length-extension attacks if used as a naive MAC.',
      'Like all unkeyed hashes, it cannot prove who created a digest — use HMAC or digital signatures.',
      'Not suitable for storing passwords directly; use a slow memory-hard KDF such as Argon2id or scrypt.',
      'SHA-256 and SHA-512 share design ancestry with SHA-1, which is why SHA-3 was added as an independent backup.',
    ],
    attacks: [
      'Length extension on H(secret ‖ message) constructions (mitigated by HMAC).',
      'Birthday-bound collision search requires ~2¹²⁸ operations — infeasible in practice.',
      'Weaknesses in truncated or reduced-round variants do not break full SHA-256.',
    ],
    usedToday: [
      'TLS certificates, code signing, PGP/GPG and software download checksums.',
      'Bitcoin mining and transaction/merkle hashes; Git content addressing (SHA-1 migrating to SHA-256).',
      'File integrity (SHA-256SUMS), password KDFs (PBKDF2-HMAC-SHA256) and HMAC-SHA-256.',
    ],
    verdict: 'Reach for SHA-256 (or SHA-512) for integrity and fingerprints. For keyed authentication use HMAC-SHA-256, and for passwords use Argon2id.',
    quiz: [
      {
        question: 'Which property makes a single-character input change transform roughly half the SHA-256 digest?',
        options: ['Base64 encoding', 'The avalanche effect', 'PKCS#7 padding'],
        answer: 1,
        explanation: 'Diffusion across 64 compression rounds ensures a small input change propagates to about half of the output bits.',
      },
      {
        question: 'Why should you not build a MAC as H(secret ‖ message) with SHA-256?',
        options: ['It is too slow', 'Length-extension attacks can forge valid hashes', 'It produces Base64 output'],
        answer: 1,
        explanation: 'Merkle–Damgård hashes allow extending a known digest; HMAC’s nested construction prevents this.',
      },
      {
        question: 'Can you decrypt a SHA-256 digest?',
        options: ['Yes, with the right key', 'Yes, by reversing the 64 rounds', 'No — hashes are one-way, not encryption'],
        answer: 2,
        explanation: 'A hash is a many-to-one one-way function with no key and no inverse; only guessing or cracking can recover an input.',
      },
    ],
    related: ['sha3', 'hmac', 'aes-gcm'],
  },
  {
    slug: 'sha3',
    name: 'SHA-3 (FIPS 202)',
    shortName: 'SHA-3',
    tagline: 'The sponge-based backup to SHA-2',
    category: 'hash',
    status: 'recommended',
    year: '2015',
    origin: 'Belgium / Italy → NIST (FIPS 202)',
    inventor: 'Guido Bertoni, Joan Daemen, Michaël Peeters, Gilles Van Assche (Keccak team)',
    visual: 'sha3',
    toolHref: '/?tab=hash&algo=sha3-256',
    intro:
      'SHA-3 is not a replacement that obsoletes SHA-2, but an independent alternative built on a completely different mathematical structure: a sponge over the Keccak-f[1600] permutation. SalaKey uses Node.js native FIPS 202 SHA3 — not CryptoJS’s original Keccak.',
    history: [
      'In 2007 NIST opened the SHA-3 competition to find a hash design independent of SHA-1/SHA-2’s Merkle–Damgård structure, in case a future breakthrough threatened the entire family. Of 64 initial submissions, Keccak — designed by Guido Bertoni, Joan Daemen, Michaël Peeters and Gilles Van Assche — was selected in October 2012 and published as FIPS 202 in August 2015.',
      'Keccak uses a sponge construction over a 1600-bit state arranged as a 5×5 array of 64-bit lanes, permuted by 24 rounds of θ, ρ, π, χ and ι steps. It absorbs message blocks into the rate portion and squeezes out the digest. SHA3-256 uses a rate of 1088 bits and capacity of 512 bits.',
      'Subtle but important: NIST changed Keccak’s domain-separation padding byte from 0x01 (original Keccak, used by Ethereum as "Keccak-256") to 0x06 (FIPS 202 SHA3). CryptoJS’s `SHA3` implements the original Keccak, so its output differs from official SHA3-256 test vectors. SalaKey uses `node:crypto`’s `sha3-256` and `sha3-512`, which match FIPS 202 (verified: SHA3-256("Hello World") = e167f68d…).',
    ],
    howItWorks: [
      { title: 'Initialise a 1600-bit state', detail: 'Keccak-f[1600] operates on 25 lanes of 64 bits each, initially all zero.' },
      { title: 'Split state into rate and capacity', detail: 'rate r is XORed with message blocks; capacity c = 1600 − r provides security and is never directly output. SHA3-256: r = 1088 bits, c = 512 bits.' },
      { title: 'Absorb with domain-separation padding', detail: 'Append 0x06 … 0x80 padding, XOR each r-bit block into the rate, then apply Keccak-f[1600].' },
      { title: 'Permute for 24 rounds', detail: 'Five step mappings (θ, ρ, π, χ, ι) diffuse bits across the entire 5×5 state.' },
      { title: 'Squeeze the digest', detail: 'Read r bits from the state, permuting again if more output is needed, then truncate to 256 or 512 bits.' },
    ],
    workedExample: {
      title: 'FIPS 202 verification vector',
      lines: [
        { label: 'Input', value: 'Hello World' },
        { label: 'SHA3-256 (FIPS 202, Node.js)', value: 'e167f68d6563d75bb25f3aa49c29ef612d41352dc00606de7cbd630bb2665f51' },
        { label: 'SHA3-512 (FIPS 202, Node.js)', value: '3d58a719c6866b0214f96b0a67b37e51a91e233ce0be126a08f35fdf4c043c6126f40139bfbc338d44eb2a03de9f7bb8eff0ac260b3629811e389a5fbee8a894' },
        { label: 'Note', value: 'CryptoJS SHA3("Hello World") returns original Keccak-256 and will NOT match the value above' },
      ],
      note: 'SHA-3 is intentionally diverse: its permutation and sponge design share no structural weakness assumptions with SHA-2.',
    },
    advantages: [
      'Structurally independent of SHA-2/Merkle–Damgård — valuable cryptographic diversity.',
      'Immune to length-extension attacks by design (capacity bits are never output).',
      'Efficient permutations and naturally supports extendable-output functions (SHAKE128/256).',
      'Resistant to known cryptanalytic attacks after more than a decade of scrutiny.',
    ],
    flaws: [
      'Slower than SHA-256 in pure software on typical CPUs (hardware acceleration for SHA-2 is widespread).',
      'Not a drop-in security upgrade over SHA-256; SHA-256 remains unbroken.',
      'Room-size confusion: original Keccak ≠ FIPS 202 SHA3 ≠ SHAKE XOF, and libraries often mix them up.',
      'Not for password storage — hashes are still too fast; use Argon2id.',
    ],
    attacks: [
      'No practical collision or preimage attack on full SHA3-256/SHA3-512.',
      'Reduced-round Keccak analysis exists, but the 24-round standard retains a wide security margin.',
      'Implementation pitfall: using 0x01 padding (Keccak) when FIPS 202 0x06 padding was expected.',
    ],
    usedToday: [
      'NIST standards, government and long-term archival integrity where algorithm diversity is desired.',
      'Ethereum uses original Keccak-256 (0x01 padding) for addresses and hashes — a common source of confusion.',
      'SHAKE extendable-output functions for key derivation, randomness expansion and post-quantum schemes.',
      'TLS and Protocol buffers can negotiate SHA-3, though SHA-2 and SHA-3-free ChaCha20 dominate today.',
    ],
    verdict: 'SHA3-256/512 are excellent, standards-compliant choices. Use SHA-256 for maximum speed/compatibility and SHA-3 when you want independent design diversity.',
    quiz: [
      {
        question: 'What construction does SHA-3 use instead of Merkle–Damgård?',
        options: ['Feistel network', 'Sponge construction with Keccak-f[1600]', 'RSA modulus'],
        answer: 1,
        explanation: 'SHA-3 absorbs message blocks into the rate of a 1600-bit state and squeezes output after permutations.',
      },
      {
        question: 'Why does CryptoJS’s SHA3 not match SalaKey’s SHA3-256?',
        options: ['Different character encoding', 'CryptoJS implements original Keccak with 0x01 padding, not FIPS 202 0x06', 'Different digest length'],
        answer: 1,
        explanation: 'NIST changed the domain-separation padding byte; SalaKey uses Node’s FIPS 202 sha3-256.',
      },
      {
        question: 'In SHA3-256, how large are the rate and capacity?',
        options: ['512 / 1088 bits', '1088 / 512 bits', '800 / 800 bits'],
        answer: 1,
        explanation: 'For SHA3-256 the rate is 1088 bits and capacity 512 bits, summing to the 1600-bit state.',
      },
    ],
    related: ['sha256', 'hmac', 'aes-gcm'],
  },
  {
    slug: 'hmac',
    name: 'HMAC',
    shortName: 'HMAC',
    tagline: 'A keyed checksum that proves who signed the message',
    category: 'mac',
    status: 'recommended',
    year: '1996',
    origin: 'United States / Israel',
    inventor: 'Mihir Bellare, Ran Canetti & Hugo Krawczyk',
    visual: 'hmac',
    toolHref: '/?tab=hash&algo=sha256',
    intro:
      'A plain hash proves nothing about authorship: anyone can recompute it. HMAC mixes a shared secret key into two nested hash passes, so only someone who holds the key can produce a valid tag — and anyone with the key can verify it.',
    history: [
      'Bellare, Canetti and Krawczyk published the HMAC construction in 1996 (RFC 2104, 1997; FIPS 198-1, 2008) after showing that naive keyed-hash constructions such as H(key ‖ message) and H(message ‖ key) suffer from length-extension and collision weaknesses.',
      'HMAC works with any iterated cryptographic hash — HMAC-SHA-256 and HMAC-SHA-512 are the modern standards, while HMAC-SHA-1 survives in older protocols. Notably, HMAC-MD5 and HMAC-SHA-1 are far more resilient than their bare hash functions because HMAC does not depend on collision resistance in the same way, though new systems should still use HMAC-SHA-256.',
      'Verification must compare the computed and received tags in constant time (crypto.timingSafeEqual) so the comparison duration does not leak how many leading bytes matched.',
    ],
    howItWorks: [
      { title: 'Prepare the key', detail: 'If the key is longer than the hash block size (64 bytes for SHA-256), hash it; if shorter, pad with zeros to block size.' },
      { title: 'Create the inner key', detail: 'XOR the block-sized key with ipad = 0x36 repeated 64 times.' },
      { title: 'Hash the inner pad + message', detail: 'Compute inner = H((K ⊕ ipad) ‖ message).' },
      { title: 'Create the outer key', detail: 'XOR the original block-sized key with opad = 0x5c repeated 64 times.' },
      { title: 'Hash the outer pad + inner digest', detail: 'MAC = H((K ⊕ opad) ‖ inner), truncated to the hash output length (256 bits for HMAC-SHA-256).' },
      { title: 'Verify in constant time', detail: 'Recompute the MAC and compare all bytes with timingSafeEqual; accept only if equal length and identical bytes.' },
    ],
    workedExample: {
      title: 'HMAC-SHA-256 example',
      lines: [
        { label: 'Key', value: 'shared-webhook-secret' },
        { label: 'Message', value: 'event=invoice.paid&id=inv_42' },
        { label: 'Formula', value: 'HMAC-SHA256(key, message) = SHA256((K ⊕ 0x5c…) ‖ SHA256((K ⊕ 0x36…) ‖ message))' },
        { label: 'Verification', value: 'Constant-time byte comparison; a single differing byte rejects the signature' },
      ],
      note: 'HMAC gives authentication and integrity, not confidentiality — the message travels in plain text unless you also encrypt it (as in AES-256-GCM).',
    },
    advantages: [
      'Strong security proof under standard hash assumptions; immune to length extension.',
      'Simple, fast and available in every crypto library and language.',
      'Reuses SHA-256/SHA-512 without needing a separate block cipher.',
      'Supports symmetric authentication: both parties share one secret.',
    ],
    flaws: [
      'Requires a secret key shared through a trusted channel — key distribution is still the hard problem.',
      'Symmetric: any verifier can also forge tags, so it cannot provide non-repudiation (use digital signatures instead).',
      'Vulnerable to timing attacks if verification uses ordinary string equality instead of constant-time comparison.',
      'Does not encrypt the message.',
    ],
    attacks: [
      'Timing side channel on non-constant-time tag comparison (byte-by-byte leak).',
      'Key guessing / offline brute force if a weak shared secret is used.',
      'Replay attacks: a valid (message, tag) pair stays valid forever unless you include timestamps or nonces.',
    ],
    usedToday: [
      'Webhook signatures (GitHub, Stripe, Shopify) to prove requests came from the sender.',
      'AWS Signature Version 4 and many cloud API authentication schemes.',
      'JWT HS256 signing, TOTP (RFC 6238) one-time codes, and IPsec/TLS 1.2 PRF.',
    ],
    verdict: 'Use HMAC-SHA-256 whenever two parties share a secret and need to verify message integrity and origin. Compare tags in constant time.',
    quiz: [
      {
        question: 'What security property does HMAC add over a plain SHA-256 hash?',
        options: ['Encryption of the message', 'Keyed authentication — only key holders can produce a valid tag', 'Compression'],
        answer: 1,
        explanation: 'The secret key makes the tag unforgeable without the key, unlike an unkeyed hash anyone can recompute.',
      },
      {
        question: 'What are the two padding constants used inside HMAC?',
        options: ['0x36 (ipad) and 0x5c (opad)', '0x00 and 0xff', '0x01 and 0x80'],
        answer: 0,
        explanation: 'The key is XORed with ipad = 0x36… for the inner hash and opad = 0x5c… for the outer hash.',
      },
      {
        question: 'Why must HMAC verification use timingSafeEqual?',
        options: ['To speed up hashing', 'To prevent timing side channels that leak matching prefix bytes', 'To compress the key'],
        answer: 1,
        explanation: 'Early-exit string comparison reveals how many leading bytes matched, which can let an attacker forge a tag byte by byte.',
      },
    ],
    related: ['sha256', 'sha3', 'aes-gcm'],
  },
  {
    slug: 'base64',
    name: 'Base64 & Hex Encoding',
    shortName: 'Base64',
    tagline: 'Text-safe bytes — encoding is NOT encryption',
    category: 'encoding',
    status: 'historical',
    year: 'RFC 4648 (2006); MIME 1996',
    origin: 'IETF',
    inventor: 'IETF Network Working Group (originating in RFC 1421 PEM, 1993)',
    visual: 'base64',
    toolHref: '/?tab=encode&algo=base64&direction=encode',
    intro:
      'Base64 and Hex turn arbitrary bytes into plain text so they can survive JSON, email, URLs and config files. They use no key and provide zero secrecy — anyone can decode them in an instant.',
    history: [
      'Base64 grew out of early email standards: RFC 1421 (Privacy-Enhanced Mail, 1993) and RFC 2045 (MIME, 1996) needed a way to carry 8-bit binary attachments through 7-bit ASCII mail channels. RFC 4648 (2006) consolidated Base64, Base32, Base16 (Hex) and the URL-safe Base64URL alphabet.',
      'The idea is simple: take 24 bits (3 bytes), split them into four 6-bit numbers (0–63), and map each to a character from A–Z, a–z, 0–9, + and /. When the input is not a multiple of three bytes, one or two `=` padding characters are appended. Base64URL replaces + and / with − and _ and usually drops padding for safe use in URLs and JWTs.',
      'A recurring real-world mistake is treating Base64 as encryption — including "Base64-encoded passwords" in configs or assuming an `Authorization: Basic` header is secure. It is a transport representation, not a security control.',
    ],
    howItWorks: [
      { title: 'Convert text to bytes', detail: 'Encode UTF-8 text (or take raw binary bytes). "Man" is the three bytes 0x4D 0x61 0x6E.' },
      { title: 'Group into 24-bit triplets', detail: 'Combine each three bytes into 24 bits: 01001101 01100001 01101110.' },
      { title: 'Split into four 6-bit groups', detail: '24 bits ÷ 6 = 4 values: 010011 (19), 010110 (22), 000101 (5), 101110 (46).' },
      { title: 'Map to the alphabet', detail: 'Index 19 = T, 22 = W, 5 = F, 46 = u, producing "TWFu".' },
      { title: 'Pad short inputs', detail: 'If 1 or 2 bytes remain, pad the bit group with zeros and add == or = respectively ("Ma" → "TWE=", "M" → "TQ==").' },
    ],
    workedExample: {
      title: 'Verified encoding example',
      lines: [
        { label: 'Text', value: 'Man' },
        { label: 'UTF-8 bytes', value: '4D 61 6E  →  01001101 01100001 01101110' },
        { label: '6-bit groups', value: '010011 (19) · 010110 (22) · 000101 (5) · 101110 (46)' },
        { label: 'Base64', value: 'TWFu' },
        { label: 'SalaKey sample', value: '"SalaKey: secret key 🔐" → "U2FsYUtleTogc2VjcmV0IGtleSDwn5SQ"' },
      ],
      note: 'Base64 expands data by roughly 33% (4 output chars per 3 input bytes). Hex expands by 100% (2 chars per byte) but is easy to read and debug.',
    },
    advantages: [
      'Makes arbitrary bytes safe for text-only transports (JSON, email, XML, URLs, config files).',
      'Reversible and lossless when UTF-8 decoding is handled correctly.',
      'Base64URL is compact and safe in URL paths, query strings and JWT segments.',
      'Universal support in every programming language.',
    ],
    flaws: [
      'No key, no confidentiality, no integrity — anyone can decode or modify it.',
      'Not a password-storage or secret-hiding mechanism.',
      'About 33% size overhead (Hex: 100%).',
      'Decoding is unforgiving about invalid characters and UTF-8 validity; SalaKey rejects malformed input.',
    ],
    attacks: [
      'None against the encoding itself — the risk is misuse (treating encoded data as protected).',
      'Basic Auth over HTTP sends Base64 credentials that are trivially decoded in transit; always use HTTPS.',
      'Length and padding can leak rough message length if used naively.',
    ],
    usedToday: [
      'MIME email attachments, data: URIs in CSS/HTML, and embedding images in JSON.',
      'JWT tokens (Base64URL), OAuth tokens and Basic HTTP authentication.',
      'Carrying binary ciphertext (like SKG1 envelopes or OpenSSL Salted__ output) in text fields.',
    ],
    verdict: 'Use Base64/Hex only to transport bytes safely. Combine with AES-256-GCM for secrecy and HMAC or a signature for integrity.',
    quiz: [
      {
        question: 'How many input bytes become four Base64 characters?',
        options: ['2 bytes', '3 bytes', '4 bytes'],
        answer: 1,
        explanation: 'Three bytes = 24 bits, split into four 6-bit groups, each mapped to one Base64 character.',
      },
      {
        question: 'Is a Base64-encoded password protected?',
        options: ['Yes, it needs a key', 'No — it is reversible by anyone', 'Only when using Base64URL'],
        answer: 1,
        explanation: 'Encoding uses a public fixed alphabet and no key; it offers zero confidentiality.',
      },
      {
        question: 'What does Base64URL change compared with standard Base64?',
        options: ['It encrypts the bytes', 'It uses − and _ instead of + and / and often omits = padding', 'It outputs only 16 characters'],
        answer: 1,
        explanation: 'Those substitutions make the output safe in URLs and filenames (RFC 4648 §5).',
      },
    ],
    related: ['caesar', 'aes-gcm', 'sha256'],
  },
] as const;

/** Placeholder slug handled gracefully: "pbkdf2-note" maps to the AES-GCM lesson. */
export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug);
}

export function getLessonHref(slug: string): string {
  const target = slug === 'pbkdf2-note' ? 'aes-gcm' : slug;
  return `/learn/${target}`;
}

export function getAdjacentLessons(slug: string): { prev?: Lesson; next?: Lesson } {
  const index = LESSONS.findIndex((l) => l.slug === slug);
  if (index < 0) return {};
  return {
    prev: index > 0 ? LESSONS[index - 1] : undefined,
    next: index < LESSONS.length - 1 ? LESSONS[index + 1] : undefined,
  };
}

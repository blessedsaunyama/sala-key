'use client';

import { CaesarVisual, VigenereVisual } from '@/components/lesson/ClassicalVisuals';
import { Base64Visual, Sha256Visual, Sha3Visual } from '@/components/lesson/HashVisuals';
import { AesCbcVisual, AesGcmVisual, HmacVisual } from '@/components/lesson/ModernVisuals';
import type { VisualKind } from '@/lib/lessons';

export function LessonVisual({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case 'caesar': return <CaesarVisual />;
    case 'vigenere': return <VigenereVisual />;
    case 'aes-gcm': return <AesGcmVisual />;
    case 'aes-cbc': return <AesCbcVisual />;
    case 'sha256': return <Sha256Visual />;
    case 'sha3': return <Sha3Visual />;
    case 'hmac': return <HmacVisual />;
    case 'base64': return <Base64Visual />;
  }
}

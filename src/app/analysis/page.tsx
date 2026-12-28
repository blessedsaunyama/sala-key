import type { Metadata } from 'next';
import AnalysisTool from '@/components/AnalysisTool';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Frequency Analysis & Kasiski Examination',
  description:
    'Analyze ciphertext letter frequencies, Index of Coincidence, chi-squared, Caesar shift likelihood and possible Vigenère key lengths — right in your browser.',
  alternates: { canonical: `${SITE_URL}/analysis` },
  openGraph: {
    title: 'Frequency Analysis & Kasiski Examination | SalaKey',
    description:
      'Interactive cryptanalysis workbench with letter frequency charts, Index of Coincidence and Kasiski examination.',
    url: `${SITE_URL}/analysis`,
  },
};

export default function AnalysisPage() {
  return <AnalysisTool />;
}

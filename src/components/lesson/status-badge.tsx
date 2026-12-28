import { Badge } from '@/components/ui/badge';
import type { SecurityStatus } from '@/lib/crypto-shared';

const STATUS: Record<SecurityStatus, { label: string; className: string }> = {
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
    label: 'Historical / learning',
    className: 'border-primary/25 bg-primary/10 text-primary',
  },
};

export function StatusBadge({ status }: { status: SecurityStatus }) {
  const item = STATUS[status];
  return <Badge variant="outline" className={item.className}>{item.label}</Badge>;
}

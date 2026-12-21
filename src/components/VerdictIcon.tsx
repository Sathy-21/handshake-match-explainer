import { Ban, CircleCheck, CircleDashed, CircleDot, FileCheck, FileWarning } from 'lucide-react';
import type { Verdict } from '../lib/types.js';

const icons = {
  match: CircleCheck,
  missing: CircleDashed,
  covered: FileCheck,
  excluded: FileWarning,
  close: CircleDot,
  miss: Ban,
} satisfies Record<Verdict, typeof Ban>;

export function VerdictIcon({ verdict, size = 18 }: { verdict: Verdict; size?: number }) {
  const Icon = icons[verdict];
  return <Icon className="verdict-icon" data-verdict={verdict} size={size} strokeWidth={2} aria-hidden />;
}

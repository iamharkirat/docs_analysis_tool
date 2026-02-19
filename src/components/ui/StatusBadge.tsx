import type { FeatureStatus } from '@/lib/features';

export function StatusBadge({ status }: { status: FeatureStatus }) {
  if (status === 'present')
    return <span className="inline-flex items-center gap-1 text-[#16a34a] font-semibold text-sm"><span className="text-base">✓</span> Present</span>;
  if (status === 'absent')
    return <span className="inline-flex items-center gap-1 text-[#dc2626] font-semibold text-sm"><span className="text-base">✗</span> Absent</span>;
  return <span className="inline-flex items-center gap-1 text-[#d97706] font-semibold text-sm"><span className="text-base">?</span> Uncertain</span>;
}

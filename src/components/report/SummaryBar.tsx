import type { FeatureRow, MetaFile } from '@/lib/data/storage';
import { effectiveStatus } from './utils';

export function SummaryBar({ rows, meta }: { rows: FeatureRow[]; meta: MetaFile }) {
  const present   = rows.filter((r) => effectiveStatus(r) === 'present').length;
  const absent    = rows.filter((r) => effectiveStatus(r) === 'absent').length;
  const uncertain = rows.filter((r) => effectiveStatus(r) === 'uncertain').length;

  const stats = [
    { label: 'Opp. Score',     value: `${meta.opportunityScore}/10`, color: meta.opportunityScore >= 7 ? '#f85149' : meta.opportunityScore >= 4 ? '#d29922' : '#3fb950' },
    { label: 'Features Present', value: present,   color: '#3fb950' },
    { label: 'Gaps (Absent)',    value: absent,    color: '#f85149' },
    { label: 'Uncertain',        value: uncertain, color: '#d29922' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {stats.map((s) => (
        <div key={s.label} className="bg-[#161b22] rounded-xl border border-[#30363d] p-4">
          <p className="text-[11px] text-[#8b949e] font-medium uppercase tracking-wide mb-1">{s.label}</p>
          <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
        </div>
      ))}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { FEATURES, FEATURE_MAP } from '@/lib/features';
import type { FeatureRow } from '@/lib/data/storage';
import type { FeatureStatus } from '@/lib/features';
import { DetailPanel } from './DetailPanel';
import { effectiveStatus } from './utils';

const GROUPS = [
  { key: 'ai',            label: 'AI Ready' },
  { key: 'api',           label: 'API Docs' },
  { key: 'access',        label: 'Search & Access' },
  { key: 'readability',   label: 'Easy to Understand' },
  { key: 'comprehensive', label: 'Comprehensive' },
  { key: 'aesthetic',     label: 'Aesthetic' },
  { key: 'developer',     label: 'Developer Friendly' },
  { key: 'customization',   label: 'Customization' },
  { key: 'discoverability', label: 'Discoverability' },
] as const;

function StatusChip({ status }: { status: FeatureStatus }) {
  if (status === 'present')
    return <span className="text-[#3fb950] font-semibold text-xs flex items-center gap-1"><span>✓</span> Present</span>;
  if (status === 'absent')
    return <span className="text-[#f85149] font-semibold text-xs flex items-center gap-1"><span>✗</span> Absent</span>;
  return <span className="text-[#d29922] font-semibold text-xs flex items-center gap-1"><span>~</span> Uncertain</span>;
}

function PlanChip({ plan }: { plan: string }) {
  const cls = plan === 'Enterprise' ? 'badge-enterprise' : plan === 'Pro' ? 'badge-pro' : 'badge-hobby';
  return <span className={cls}>{plan}</span>;
}

interface Props {
  rows: FeatureRow[];
  slug: string;
  timestamp: string;
  onRowUpdated: (featureId: string, newStatus: FeatureStatus) => void;
}

export function GapMatrix({ rows, slug, timestamp, onRowUpdated }: Props) {
  const [filterStatus, setFilterStatus]   = useState<string>('All');
  const [collapsed, setCollapsed]         = useState<Set<string>>(new Set());
  const [detailFeature, setDetailFeature] = useState<string | null>(null);
  const [savingId, setSavingId]           = useState<string | null>(null);

  function toggleGroup(key: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  async function handleOverride(featureId: string, newStatus: FeatureStatus) {
    setSavingId(featureId);
    try {
      await fetch(`/api/reports/${slug}/${timestamp}/feature/${featureId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      onRowUpdated(featureId, newStatus);
    } finally {
      setSavingId(null);
    }
  }

  const filtered = rows.filter((r) => filterStatus === 'All' || effectiveStatus(r) === filterStatus);

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-4">
        <label className="text-xs text-[#8b949e] font-medium">Status:</label>
        <div className="flex gap-1">
          {['All', 'present', 'absent', 'uncertain'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`text-xs px-3 py-1 rounded-md border transition-colors ${
                filterStatus === s
                  ? 'bg-[#1a9e5e]/20 border-[#1a9e5e]/40 text-[#1a9e5e]'
                  : 'border-[#30363d] text-[#8b949e] hover:border-[#8b949e]'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#8b949e] ml-auto">{filtered.length} of {rows.length} features</span>
      </div>

      {/* Table */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#30363d]">
              <th className="px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase">Feature</th>
              <th className="px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase hidden md:table-cell">Description</th>
              <th className="px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase">Status</th>
              <th className="px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase">Plan</th>
              <th className="px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase">Override</th>
            </tr>
          </thead>
          <tbody>
            {GROUPS.map(({ key, label }) => {
              const groupRows = filtered.filter((r) => {
                const f = FEATURE_MAP[r.featureId];
                return f?.group === key;
              });
              if (groupRows.length === 0) return null;
              const isCollapsed = collapsed.has(key);

              const present   = groupRows.filter((r) => effectiveStatus(r) === 'present').length;
              const absent    = groupRows.filter((r) => effectiveStatus(r) === 'absent').length;
              const uncertain = groupRows.filter((r) => effectiveStatus(r) === 'uncertain').length;

              return (
                <>
                  {/* Group header */}
                  <tr
                    key={`grp-${key}`}
                    className="border-b border-[#30363d] bg-[#0d1117]/60 cursor-pointer hover:bg-[#0d1117]"
                    onClick={() => toggleGroup(key)}
                  >
                    <td colSpan={5} className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#8b949e]">{isCollapsed ? '▶' : '▼'}</span>
                        <span className="font-bold text-[#e6edf3] text-xs uppercase tracking-wide">{label}</span>
                        <div className="flex gap-2 ml-2">
                          {present   > 0 && <span className="text-[10px] text-[#3fb950]">{present} present</span>}
                          {absent    > 0 && <span className="text-[10px] text-[#f85149]">{absent} absent</span>}
                          {uncertain > 0 && <span className="text-[10px] text-[#d29922]">{uncertain} uncertain</span>}
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* Feature rows */}
                  {!isCollapsed && groupRows.map((row) => {
                    const status  = effectiveStatus(row);
                    const feature = FEATURE_MAP[row.featureId];
                    const rowBg   = status === 'absent' ? 'bg-red-950/10' : '';

                    return (
                      <tr key={row.featureId} className={`border-b border-[#30363d] hover:bg-[#1c2333] transition-colors ${rowBg}`}>
                        <td className="px-4 py-3">
                          <button
                            className="text-left text-[#e6edf3] hover:text-[#1a9e5e] font-medium text-xs flex items-center gap-2"
                            onClick={() => setDetailFeature(row.featureId)}
                          >
                            {row.featureName}
                            {row.overridden && (
                              <span className="text-[9px] text-purple-400 bg-purple-900/30 px-1.5 rounded border border-purple-800/30">edited</span>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell text-[#8b949e] text-xs max-w-[260px]">
                          {feature?.description.slice(0, 80)}{(feature?.description.length ?? 0) > 80 ? '…' : ''}
                        </td>
                        <td className="px-4 py-3"><StatusChip status={status} /></td>
                        <td className="px-4 py-3"><PlanChip plan={row.plan} /></td>
                        <td className="px-4 py-3">
                          <select
                            value={row.overridden && row.overrideValue ? row.overrideValue : row.status}
                            onChange={(e) => handleOverride(row.featureId, e.target.value as FeatureStatus)}
                            disabled={savingId === row.featureId}
                            className="text-xs bg-[#0d1117] border border-[#30363d] text-[#e6edf3] rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#1a9e5e] disabled:opacity-50"
                          >
                            <option value="present">✓ Present</option>
                            <option value="absent">✗ Absent</option>
                            <option value="uncertain">~ Uncertain</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      {detailFeature && (
        <DetailPanel featureId={detailFeature} onClose={() => setDetailFeature(null)} />
      )}
    </div>
  );
}

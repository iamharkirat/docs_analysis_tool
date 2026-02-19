'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { MetaFile } from '@/lib/data/storage';
import {
  FEATURE_MAP,
  AI_DISPLAY_TAGS, API_DISPLAY_TAGS, ACCESS_DISPLAY_TAGS,
  READABILITY_DISPLAY_TAGS, COMPREHENSIVE_DISPLAY_TAGS,
  AESTHETIC_DISPLAY_TAGS, DEVELOPER_DISPLAY_TAGS, CUSTOM_DISPLAY_TAGS,
  DISCOVERABILITY_DISPLAY_TAGS,
} from '@/lib/features';

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function domain(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: 'HIGH' | 'MEDIUM' | 'LOW' }) {
  const cls = priority === 'HIGH' ? 'priority-high' : priority === 'MEDIUM' ? 'priority-medium' : 'priority-low';
  return <span className={cls}>{priority}</span>;
}

function OppScore({ score }: { score: number }) {
  const color = score >= 7 ? '#f85149' : score >= 4 ? '#d29922' : '#3fb950';
  const pct   = (score / 10) * 100;
  return (
    <div className="flex items-center gap-2 min-w-[90px]">
      <span className="text-[#e6edf3] font-bold text-sm w-8">{score}/10</span>
      <div className="flex-1 bg-[#30363d] rounded-full h-1.5">
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function FeatureTags({
  displayTags,
  absentIds,
  uncertainIds,
  score,
  total,
}: {
  displayTags: string[];
  absentIds: string[];
  uncertainIds: string[];
  score: number;
  total: number;
}) {
  const tagStatus = (tag: string): 'present' | 'absent' | 'uncertain' => {
    const feature = Object.values(FEATURE_MAP).find((f) => f.shortTag === tag);
    if (!feature) return 'uncertain';
    if (absentIds.includes(feature.featureId))    return 'absent';
    if (uncertainIds.includes(feature.featureId)) return 'uncertain';
    return 'present';
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {displayTags.map((tag) => {
          const status = tagStatus(tag);
          return (
            <span
              key={tag}
              className={`text-[11px] font-mono font-semibold flex items-center gap-0.5 ${
                status === 'present'   ? 'text-[#3fb950]' :
                status === 'absent'   ? 'text-[#f85149]' :
                                        'text-[#d29922]'
              }`}
            >
              {status === 'present' ? '✓' : status === 'absent' ? '✗' : '~'} {tag}
            </span>
          );
        })}
      </div>
      <p className="text-[11px] text-[#8b949e]">Score: {score}/{total}</p>
    </div>
  );
}

function KeyGaps({ absentIds, limit = 4 }: { absentIds: string[]; limit?: number }) {
  const shown = absentIds.slice(0, limit);
  return (
    <ul className="space-y-0.5">
      {shown.map((id) => (
        <li key={id} className="text-[11px] text-[#f85149] flex items-start gap-1.5">
          <span className="mt-0.5">•</span>
          <span>{FEATURE_MAP[id]?.featureName ?? id}</span>
        </li>
      ))}
      {absentIds.length > limit && (
        <li className="text-[11px] text-[#8b949e]">+{absentIds.length - limit} more</li>
      )}
    </ul>
  );
}

function PitchPoints({ meta, expanded, onToggle }: { meta: MetaFile; expanded: boolean; onToggle: () => void }) {
  const pitchItems = [
    ...(meta.absentFeatureIds ?? []).map((id) => ({ id, urgent: true })),
    ...(meta.uncertainFeatureIds ?? []).map((id) => ({ id, urgent: false })),
  ];

  return (
    <div className="min-w-[200px]">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[11px] text-[#8b949e]">{pitchItems.length} recommendations</span>
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(); }}
          className="text-[11px] text-[#1a9e5e] border border-[#1a9e5e]/40 px-2 py-0.5 rounded hover:bg-[#1a9e5e]/10 transition-colors"
        >
          {expanded ? 'Hide Pitch' : 'Show Pitch'}
        </button>
      </div>

      {expanded && (
        <div className="space-y-3 pt-1">
          {pitchItems.map(({ id, urgent }) => {
            const feature = FEATURE_MAP[id];
            if (!feature) return null;
            return (
              <div key={id} className="flex gap-2">
                <span className="mt-0.5 flex-shrink-0 text-xs">{urgent ? '🔴' : '🟡'}</span>
                <div>
                  <p className="text-xs font-semibold text-[#e6edf3]">{feature.featureName}</p>
                  <p className="text-[11px] text-[#8b949e] leading-snug mt-0.5 line-clamp-2">{feature.talkingPoint}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main table ────────────────────────────────────────────────────────────────

export function HistoryTable({ metas }: { metas: MetaFile[] }) {
  const router = useRouter();
  const [expandedPitch, setExpandedPitch] = useState<Set<string>>(new Set());

  function togglePitch(key: string) {
    setExpandedPitch((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  if (metas.length === 0) {
    return (
      <div className="border border-[#30363d] rounded-xl p-16 text-center bg-[#161b22]">
        <p className="text-[#e6edf3] font-semibold mb-1">No analyses yet</p>
        <p className="text-[#8b949e] text-sm">Click &ldquo;+ New Analysis&rdquo; above to get started.</p>
      </div>
    );
  }

  const COLS = [
    { label: 'COMPANY',      width: 'w-[180px]' },
    { label: 'OPP. SCORE',   width: 'w-[140px]' },
    { label: 'PRIORITY',     width: 'w-[90px]'  },
    { label: 'PLATFORM',     width: 'w-[110px]' },
    { label: 'AI READY',     width: 'w-[150px]' },
    { label: 'API DOCS',     width: 'w-[120px]' },
    { label: 'SEARCH',       width: 'w-[150px]' },
    { label: 'READABLE',     width: 'w-[150px]' },
    { label: 'COMPLETE',     width: 'w-[150px]' },
    { label: 'AESTHETIC',    width: 'w-[150px]' },
    { label: 'DEV FRIENDLY', width: 'w-[150px]' },
    { label: 'CUSTOM',       width: 'w-[150px]' },
    { label: 'DISCOV',       width: 'w-[150px]' },
    { label: 'KEY GAPS',     width: 'w-[180px]' },
    { label: 'PITCH POINTS', width: 'w-[220px]' },
  ];

  return (
    <div className="border border-[#30363d] rounded-xl overflow-hidden bg-[#161b22]">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#30363d]">
              {COLS.map((c) => (
                <th key={c.label} className={`${c.width} px-4 py-3 text-left text-[10px] font-bold text-[#8b949e] tracking-widest uppercase`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metas.map((meta) => {
              const key = `${meta.slug}-${meta.timestamp}`;
              const isPitchOpen = expandedPitch.has(key);
              const absent = meta.absentFeatureIds ?? [];
              const uncertain = meta.uncertainFeatureIds ?? [];

              return (
                <tr
                  key={key}
                  className="border-b border-[#30363d] hover:bg-[#1c2333] transition-colors cursor-pointer align-top"
                  onClick={() => router.push(`/report/${meta.slug}/${meta.timestamp}`)}
                >
                  {/* Company */}
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#e6edf3] text-sm">{meta.companyName}</p>
                    <a
                      href={meta.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[11px] text-[#1a9e5e] hover:underline"
                    >
                      {domain(meta.docsUrl)}
                    </a>
                    <p className="text-[10px] text-[#8b949e] mt-0.5">{formatDate(meta.date)}</p>
                    <a
                      href={`/api/reports/${meta.slug}/${meta.timestamp}/download`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[10px] text-[#8b949e] hover:text-[#e6edf3] mt-1 flex items-center gap-1 w-fit"
                    >
                      ↓ CSV
                    </a>
                  </td>

                  {/* Opp Score */}
                  <td className="px-4 py-4">
                    <OppScore score={meta.opportunityScore} />
                  </td>

                  {/* Priority */}
                  <td className="px-4 py-4">
                    <PriorityBadge priority={meta.priority} />
                  </td>

                  {/* Platform */}
                  <td className="px-4 py-4">
                    <span className="text-[#8b949e] text-xs">{meta.platform}</span>
                  </td>

                  {/* AI Ready */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={AI_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.aiScore ?? 0} total={3}
                    />
                  </td>

                  {/* API Docs */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={API_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.apiScore ?? 0} total={2}
                    />
                  </td>

                  {/* Search & Access */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={ACCESS_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.accessScore ?? 0} total={4}
                    />
                  </td>

                  {/* Readable */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={READABILITY_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.readabilityScore ?? 0} total={4}
                    />
                  </td>

                  {/* Comprehensive */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={COMPREHENSIVE_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.comprehensiveScore ?? 0} total={4}
                    />
                  </td>

                  {/* Aesthetic */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={AESTHETIC_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.aestheticScore ?? 0} total={6}
                    />
                  </td>

                  {/* Developer Friendly */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={DEVELOPER_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.developerScore ?? 0} total={5}
                    />
                  </td>

                  {/* Customization */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={CUSTOM_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.customizationScore ?? 0} total={4}
                    />
                  </td>

                  {/* Discoverability */}
                  <td className="px-4 py-4">
                    <FeatureTags
                      displayTags={DISCOVERABILITY_DISPLAY_TAGS}
                      absentIds={absent} uncertainIds={uncertain}
                      score={meta.discoverabilityScore ?? 0} total={4}
                    />
                  </td>

                  {/* Key Gaps */}
                  <td className="px-4 py-4">
                    <KeyGaps absentIds={absent} />
                  </td>

                  {/* Pitch Points */}
                  <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                    <PitchPoints
                      meta={meta}
                      expanded={isPitchOpen}
                      onToggle={() => togglePitch(key)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

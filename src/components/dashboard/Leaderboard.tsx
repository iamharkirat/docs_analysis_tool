'use client';

import { useRouter } from 'next/navigation';
import type { MetaFile } from '@/lib/data/storage';

function qualityPct(meta: MetaFile): number {
  if (!meta.totalFeatures) return 0;
  return Math.round((meta.presentCount / meta.totalFeatures) * 100);
}

function grade(pct: number): { label: string; color: string } {
  if (pct >= 75) return { label: 'A', color: '#3fb950' };
  if (pct >= 55) return { label: 'B', color: '#58a6ff' };
  if (pct >= 35) return { label: 'C', color: '#d29922' };
  return             { label: 'D', color: '#f85149' };
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ metas }: { metas: MetaFile[] }) {
  const router = useRouter();

  if (metas.length === 0) return null;

  const ranked = [...metas].sort((a, b) => qualityPct(b) - qualityPct(a));

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-sm font-bold text-[#e6edf3] uppercase tracking-widest">Documentation Quality Leaderboard</h2>
        <span className="text-[10px] text-[#8b949e] border border-[#30363d] rounded px-1.5 py-0.5">ranked best → worst</span>
      </div>

      <div className="grid gap-2">
        {ranked.map((meta, i) => {
          const pct  = qualityPct(meta);
          const g    = grade(pct);
          const medal = MEDALS[i] ?? `#${i + 1}`;
          const oppColor = meta.opportunityScore >= 7 ? '#f85149' : meta.opportunityScore >= 4 ? '#d29922' : '#3fb950';

          return (
            <div
              key={`${meta.slug}-${meta.timestamp}`}
              onClick={() => router.push(`/report/${meta.slug}/${meta.timestamp}`)}
              className="flex items-center gap-4 bg-[#161b22] border border-[#30363d] rounded-xl px-4 py-3 cursor-pointer hover:bg-[#1c2333] hover:border-[#8b949e]/40 transition-all"
            >
              {/* Rank */}
              <span className="text-lg w-8 text-center flex-shrink-0">{medal}</span>

              {/* Company */}
              <div className="w-40 flex-shrink-0">
                <p className="font-semibold text-[#e6edf3] text-sm truncate">{meta.companyName}</p>
                <p className="text-[10px] text-[#8b949e]">{meta.platform}</p>
              </div>

              {/* Quality bar */}
              <div className="flex-1 flex items-center gap-3">
                <div className="flex-1 bg-[#30363d] rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: `${pct}%`, background: g.color }}
                  />
                </div>
                <span className="text-sm font-bold w-10 text-right" style={{ color: g.color }}>{pct}%</span>
                <span
                  className="text-xs font-bold w-6 text-center border rounded px-1"
                  style={{ color: g.color, borderColor: `${g.color}40` }}
                >
                  {g.label}
                </span>
              </div>

              {/* Stats */}
              <div className="flex gap-4 flex-shrink-0 text-[11px]">
                <div className="text-center">
                  <p className="text-[#3fb950] font-semibold">{meta.presentCount}</p>
                  <p className="text-[#8b949e]">present</p>
                </div>
                <div className="text-center">
                  <p className="text-[#f85149] font-semibold">{meta.absentCount}</p>
                  <p className="text-[#8b949e]">absent</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold" style={{ color: oppColor }}>{meta.opportunityScore}/10</p>
                  <p className="text-[#8b949e]">opp</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

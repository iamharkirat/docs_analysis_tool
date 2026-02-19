'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { FeatureRow, MetaFile } from '@/lib/data/storage';
import type { FeatureStatus } from '@/lib/features';
import { SummaryBar } from '@/components/report/SummaryBar';
import { GapMatrix } from '@/components/report/GapMatrix';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ReportPage() {
  const params = useParams<{ slug: string; timestamp: string }>();
  const router = useRouter();
  const [rows, setRows]       = useState<FeatureRow[]>([]);
  const [meta, setMeta]       = useState<MetaFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/reports/${params.slug}/${params.timestamp}`);
      if (!res.ok) throw new Error('Report not found');
      const data = await res.json();
      setRows(data.rows);
      setMeta(data.meta);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [params.slug, params.timestamp]);

  useEffect(() => { load(); }, [load]);

  function handleRowUpdated(featureId: string, newStatus: FeatureStatus) {
    setRows((prev) =>
      prev.map((r) => r.featureId === featureId ? { ...r, overridden: true, overrideValue: newStatus } : r)
    );
  }

  if (loading) {
    return <div className="flex items-center justify-center py-24 text-[#8b949e] text-sm animate-pulse">Loading report…</div>;
  }

  if (error || !meta) {
    return (
      <div className="text-center py-24">
        <p className="text-red-400 font-semibold mb-2">Report not found</p>
        <p className="text-[#8b949e] text-sm mb-4">{error}</p>
        <button onClick={() => router.push('/')} className="text-[#1a9e5e] hover:underline text-sm">← Back to dashboard</button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <button onClick={() => router.push('/')} className="text-xs text-[#8b949e] hover:text-[#1a9e5e] mb-3 flex items-center gap-1">
          ← All analyses
        </button>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-[#e6edf3]">{meta.companyName}</h1>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                meta.priority === 'HIGH'   ? 'priority-high'   :
                meta.priority === 'MEDIUM' ? 'priority-medium' : 'priority-low'
              }`}>{meta.priority}</span>
              <span className="text-xs text-[#8b949e] bg-[#30363d] px-2 py-0.5 rounded">{meta.platform}</span>
            </div>
            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-[#8b949e]">
              <a href={meta.docsUrl} target="_blank" rel="noreferrer" className="text-[#1a9e5e] hover:underline">{meta.docsUrl}</a>
              <span>·</span>
              <span>{formatDate(meta.date)}</span>
            </div>
          </div>
          <a
            href={`/api/reports/${params.slug}/${params.timestamp}/download`}
            className="bg-[#161b22] border border-[#30363d] text-[#e6edf3] px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#1c2333] transition-colors flex items-center gap-1.5"
          >
            ↓ Download CSV
          </a>
        </div>
      </div>

      <SummaryBar rows={rows} meta={meta} />
      <GapMatrix rows={rows} slug={params.slug} timestamp={params.timestamp} onRowUpdated={handleRowUpdated} />
    </div>
  );
}

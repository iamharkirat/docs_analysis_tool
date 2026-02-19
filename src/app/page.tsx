'use client';

import { useState, useEffect } from 'react';
import type { MetaFile } from '@/lib/data/storage';
import { NewAnalysisForm } from '@/components/dashboard/NewAnalysisForm';
import { HistoryTable } from '@/components/dashboard/HistoryTable';
import { Leaderboard } from '@/components/dashboard/Leaderboard';

export default function HomePage() {
  const [metas, setMetas]     = useState<MetaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function loadMetas() {
    try {
      const res  = await fetch('/api/reports');
      const data = await res.json();
      setMetas(Array.isArray(data) ? data : []);
    } catch {
      setMetas([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadMetas(); }, []);

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-[#e6edf3]">Prospect Gap Analysis</h1>
          <p className="text-xs text-[#8b949e] mt-0.5">
            {metas.length} {metas.length === 1 ? 'analysis' : 'analyses'} · Crawl a docs site to see which Mintlify features are missing
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-[#1a9e5e] hover:bg-[#158049] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
        >
          <span className="text-base leading-none">+</span> New Analysis
        </button>
      </div>

      {/* Inline form (shown when button clicked) */}
      {showForm && (
        <div className="mb-6">
          <NewAnalysisForm
            onComplete={() => {
              setShowForm(false);
              loadMetas();
            }}
          />
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="border border-[#30363d] rounded-xl p-12 text-center text-[#8b949e] text-sm animate-pulse bg-[#161b22]">
          Loading…
        </div>
      ) : (
        <>
          <Leaderboard metas={metas} />
          <HistoryTable metas={metas} />
        </>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type JobStatus = 'idle' | 'queued' | 'crawling' | 'detecting' | 'done' | 'error';

interface JobPollData {
  status: JobStatus;
  message: string;
  pagesVisited: number;
  companySlug?: string;
  timestamp?: string;
  error?: string;
}

interface Props {
  onComplete: () => void;
}

export function NewAnalysisForm({ onComplete }: Props) {
  const router = useRouter();
  const [open, setOpen]             = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [docsUrl, setDocsUrl]       = useState('');
  const [jobId, setJobId]           = useState<string | null>(null);
  const [jobData, setJobData]       = useState<JobPollData | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    const interval = setInterval(async () => {
      try {
        const res  = await fetch(`/api/analyse/status/${jobId}`);
        const data: JobPollData = await res.json();
        setJobData(data);
        if (data.status === 'done') {
          clearInterval(interval);
          onComplete();
          setTimeout(() => router.push(`/report/${data.companySlug}/${data.timestamp}`), 600);
        }
        if (data.status === 'error') {
          clearInterval(interval);
          setSubmitting(false);
        }
      } catch { /* keep polling */ }
    }, 1500);
    return () => clearInterval(interval);
  }, [jobId, router, onComplete]);

  function reset() {
    setOpen(false);
    setJobData(null);
    setJobId(null);
    setSubmitting(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setJobData(null);
    try {
      const res  = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, docsUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJobData({ status: 'error', message: data.error, pagesVisited: 0, error: data.error });
        setSubmitting(false);
        return;
      }
      setJobId(data.jobId);
    } catch (err) {
      const msg = String(err);
      setJobData({ status: 'error', message: msg, pagesVisited: 0, error: msg });
      setSubmitting(false);
    }
  }

  const isRunning = submitting && jobData?.status !== 'error' && jobData?.status !== 'done';
  const progressWidth =
    jobData?.status === 'done'      ? '100%' :
    jobData?.status === 'detecting' ? '85%'  :
    jobData?.status === 'crawling'  ? `${Math.min(10 + (jobData.pagesVisited ?? 0) * 1.5, 80)}%` : '5%';

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-[#1a9e5e] hover:bg-[#158049] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5"
      >
        <span className="text-base leading-none">+</span> New Analysis
      </button>
    );
  }

  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 max-w-md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-[#e6edf3]">New Gap Analysis</h2>
        <button onClick={reset} className="text-[#8b949e] hover:text-[#e6edf3] text-xl leading-none">×</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {[
          { label: 'Prospect Company Name', value: companyName, set: setCompanyName, placeholder: 'Acme Corp', type: 'text' },
          { label: 'Docs URL',              value: docsUrl,     set: setDocsUrl,     placeholder: 'https://docs.example.com', type: 'url' },
        ].map(({ label, value, set, placeholder, type }) => (
          <div key={label}>
            <label className="block text-xs font-medium text-[#8b949e] mb-1">{label}</label>
            <input
              type={type}
              required
              value={value}
              onChange={(e) => set(e.target.value)}
              placeholder={placeholder}
              disabled={isRunning}
              className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-[#e6edf3] placeholder-[#8b949e] focus:outline-none focus:ring-1 focus:ring-[#1a9e5e] focus:border-[#1a9e5e] disabled:opacity-50"
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={isRunning}
          className="w-full bg-[#1a9e5e] hover:bg-[#158049] text-white py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRunning ? 'Analysing…' : 'Start Analysis'}
        </button>
      </form>

      {jobData && (
        <div className="mt-3">
          {jobData.status === 'error' ? (
            <div className="bg-red-950/40 border border-red-900/50 rounded-lg p-3 text-xs text-red-400">
              {jobData.error}
            </div>
          ) : (
            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 bg-[#1a9e5e] rounded-full animate-pulse" />
                <span className="text-xs text-[#e6edf3]">{jobData.message}</span>
                {jobData.pagesVisited > 0 && (
                  <span className="text-[10px] text-[#8b949e] ml-auto">{jobData.pagesVisited} pages</span>
                )}
              </div>
              <div className="bg-[#30363d] rounded-full h-1">
                <div className="bg-[#1a9e5e] h-1 rounded-full transition-all duration-500" style={{ width: progressWidth }} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

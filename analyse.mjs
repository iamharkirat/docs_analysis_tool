#!/usr/bin/env node
/**
 * Batch analysis runner.
 *
 * 1. Edit prospects.csv — one row per prospect (company, url)
 * 2. Make sure `npm run dev` is running
 * 3. Run:  node analyse.mjs
 *
 * Results appear in the browser at http://localhost:3000
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE         = 'http://localhost:3000';
const __dirname    = path.dirname(fileURLToPath(import.meta.url));
const PROSPECTS_FILE = path.join(__dirname, 'prospects.csv');

// ── Parse CSV ─────────────────────────────────────────────────────────────────

function parseProspects() {
  if (!fs.existsSync(PROSPECTS_FILE)) {
    console.error(`\n  ✗ prospects.csv not found at ${PROSPECTS_FILE}\n`);
    process.exit(1);
  }

  const lines = fs.readFileSync(PROSPECTS_FILE, 'utf-8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  // Skip header row (company,url)
  const rows = lines.slice(1).map((line, i) => {
    const [company, url] = line.split(',').map((s) => s.trim());
    if (!company || !url) {
      console.warn(`  ⚠ Skipping row ${i + 2}: "${line}" (missing company or URL)`);
      return null;
    }
    return { company, url };
  }).filter(Boolean);

  return rows;
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function startAnalysis(companyName, docsUrl) {
  const res = await fetch(`${BASE}/api/analyse`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ companyName, docsUrl }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json(); // { jobId, slug, timestamp }
}

async function pollJob(jobId) {
  let lastMsg = '';
  while (true) {
    await new Promise((r) => setTimeout(r, 1500));
    const res = await fetch(`${BASE}/api/analyse/status/${jobId}`).catch(() => null);
    if (!res) continue;
    const job = await res.json();

    if (job.message !== lastMsg) {
      const pages = job.pagesVisited > 0 ? ` (${job.pagesVisited} pages)` : '';
      process.stdout.write(`\r    ${job.message}${pages}                          `);
      lastMsg = job.message;
    }

    if (job.status === 'done')  { process.stdout.write('\n'); return job; }
    if (job.status === 'error') { process.stdout.write('\n'); throw new Error(job.error || 'Unknown error'); }
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  // Check server
  try {
    await fetch(`${BASE}/api/reports`);
  } catch {
    console.error('\n  ✗ Cannot reach http://localhost:3000');
    console.error('    Run  npm run dev  first, then re-run this script.\n');
    process.exit(1);
  }

  const prospects = parseProspects();
  if (prospects.length === 0) {
    console.log('\n  No prospects found in prospects.csv — add some rows and try again.\n');
    process.exit(0);
  }

  console.log(`\n  Mintlify Gap Analysis — ${prospects.length} prospect(s) queued\n`);
  console.log('  ─────────────────────────────────────────────────────────\n');

  const results = [];

  for (let i = 0; i < prospects.length; i++) {
    const { company, url } = prospects[i];
    console.log(`  [${i + 1}/${prospects.length}] ${company}  →  ${url}`);

    try {
      const { jobId } = await startAnalysis(company, url);
      const job       = await pollJob(jobId);

      const reportUrl = `${BASE}/report/${job.companySlug}/${job.timestamp}`;
      console.log(`    ✓ Done — ${reportUrl}\n`);
      results.push({ company, url, reportUrl, ok: true });
    } catch (err) {
      console.error(`    ✗ Failed: ${err.message}\n`);
      results.push({ company, url, reportUrl: null, ok: false });
    }
  }

  // Summary
  console.log('  ─────────────────────────────────────────────────────────');
  console.log(`  Done. ${results.filter((r) => r.ok).length}/${results.length} succeeded.\n`);
  console.log(`  Open dashboard: ${BASE}\n`);
}

main().catch((err) => {
  console.error('\n  Error:', err.message, '\n');
  process.exit(1);
});

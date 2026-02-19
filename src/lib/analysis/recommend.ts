import type { FeatureRow } from '../data/storage';
import { FEATURE_MAP } from '../features';
import type { FeatureStatus } from '../features';

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

// ── Feature weights ───────────────────────────────────────────────────────────
// Higher = more impactful gap for a Mintlify pitch
const WEIGHTS: Record<string, number> = {
  // Critical — most visible, highest sales leverage
  'llm-optimizations':   2.0,
  'mcp-server':          2.0,
  'ai-assistant':        2.0,
  'api-playground':      2.0,
  'search':              2.0,
  'custom-domain':       2.0,
  // Important
  'white-labeling':      1.5,
  'authentication':      1.5,
  'ai-translations':     1.5,
  // Standard
  'built-in-components': 1.0,
  'custom-css-js':       1.0,
  'user-feedback':       1.0,
  'websockets-realtime': 1.0,
  'pdf-export':          1.0,
};

// Features scored per display column (must match AI_DISPLAY_TAGS / API_DISPLAY_TAGS / ACCESS_DISPLAY_TAGS)
const AI_SCORED_IDS     = ['llm-optimizations', 'mcp-server', 'ai-assistant'];       // /3
const API_SCORED_IDS    = ['api-playground', 'websockets-realtime', 'built-in-components']; // /3
const ACCESS_SCORED_IDS = ['search', 'custom-domain', 'authentication', 'pdf-export']; // /4

// ── Helpers ───────────────────────────────────────────────────────────────────

function effective(row: FeatureRow): FeatureStatus {
  return row.overridden && row.overrideValue ? row.overrideValue : row.status;
}

function countPresent(rows: FeatureRow[], ids: string[]): number {
  return ids.filter((id) => {
    const row = rows.find((r) => r.featureId === id);
    return row && effective(row) === 'present';
  }).length;
}

// ── Weighted opportunity score (1–10) ─────────────────────────────────────────
// absent = full weight, uncertain = half weight, present = 0
// Score = (weighted gap / total weight) × 10, rounded, clamped 1–10

export function opportunityScore(rows: FeatureRow[]): number {
  let weightedGap = 0;
  let totalWeight = 0;

  for (const row of rows) {
    const w = WEIGHTS[row.featureId] ?? 1.0;
    totalWeight += w;
    const status = effective(row);
    if      (status === 'absent')    weightedGap += w;
    else if (status === 'uncertain') weightedGap += w * 0.5;
  }

  const score = Math.round((weightedGap / totalWeight) * 10);
  return Math.max(1, Math.min(10, score));
}

export function priority(score: number): Priority {
  if (score >= 7) return 'HIGH';
  if (score >= 4) return 'MEDIUM';
  return 'LOW';
}

// ── Summary ───────────────────────────────────────────────────────────────────

export interface AnalysisSummary {
  opportunityScore: number;
  priority: Priority;
  aiScore: number;      // present out of 3 (displayed tags)
  apiScore: number;     // present out of 3 (displayed tags)
  accessScore: number;  // present out of 4 (displayed tags)
  absentFeatureIds: string[];
  uncertainFeatureIds: string[];
}

export function buildSummary(rows: FeatureRow[]): AnalysisSummary {
  const score = opportunityScore(rows);
  return {
    opportunityScore: score,
    priority:         priority(score),
    aiScore:          countPresent(rows, AI_SCORED_IDS),
    apiScore:         countPresent(rows, API_SCORED_IDS),
    accessScore:      countPresent(rows, ACCESS_SCORED_IDS),
    absentFeatureIds:    rows.filter((r) => effective(r) === 'absent').map((r) => r.featureId),
    uncertainFeatureIds: rows.filter((r) => effective(r) === 'uncertain').map((r) => r.featureId),
  };
}

import type { FeatureRow } from '../data/storage';
import { FEATURE_MAP } from '../features';
import type { FeatureStatus } from '../features';

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

// ── Feature weights ───────────────────────────────────────────────────────────
// Higher = more impactful gap for a Mintlify pitch
const WEIGHTS: Record<string, number> = {
  // AI — critical Mintlify differentiators
  'llm-optimizations':   2.0,
  'mcp-server':          2.0,
  'ai-assistant':        2.0,
  'ai-translations':     1.5,
  'user-feedback':       1.0,
  // API
  'api-playground':      2.0,
  'websockets-realtime': 1.0,
  // Access
  'search':              2.0,
  'custom-domain':       2.0,
  'authentication':      1.5,
  'pdf-export':          1.0,
  // Readability
  'clear-explanations':      1.5,
  'well-organized-content':  1.5,
  'good-examples':           1.5,
  'progressive-disclosure':  1.0,
  // Comprehensive
  'complete-api-coverage':   2.0,
  'advanced-use-cases':      1.5,
  'troubleshooting-guides':  1.5,
  'integration-examples':    1.5,
  // Aesthetic — core Mintlify pitch
  'modern-design':           2.0,
  'clean-layout':            1.5,
  'consistent-branding':     2.0,
  'visual-hierarchy':        1.0,
  'code-syntax-highlighting': 1.0,
  'images-framed':           0.5,
  // Developer Friendly
  'interactive-examples':    2.0,
  'copy-paste-code':         1.5,
  'clear-auth-docs':         1.5,
  'rate-limiting-info':      1.0,
  'error-handling-docs':     1.5,
  // Customization (image 5)
  'built-in-components':     1.0,
  'custom-components':       1.5,
  'custom-css-js':           1.0,
  'white-labeling':          1.5,
  // Discoverability
  'llms-txt':                2.0,
  'structured-schema':       1.5,
  'crawlability':            1.5,
  'api-ref-quality':         2.0,
};

// ── Features counted per display column ──────────────────────────────────────
const AI_SCORED_IDS            = ['llm-optimizations', 'mcp-server', 'ai-assistant'];
const API_SCORED_IDS           = ['api-playground', 'websockets-realtime'];
const ACCESS_SCORED_IDS        = ['search', 'custom-domain', 'authentication', 'pdf-export'];
const READABILITY_SCORED_IDS   = ['clear-explanations', 'well-organized-content', 'good-examples', 'progressive-disclosure'];
const COMPREHENSIVE_SCORED_IDS = ['complete-api-coverage', 'advanced-use-cases', 'troubleshooting-guides', 'integration-examples'];
const AESTHETIC_SCORED_IDS     = ['modern-design', 'clean-layout', 'consistent-branding', 'visual-hierarchy', 'code-syntax-highlighting', 'images-framed'];
const DEVELOPER_SCORED_IDS     = ['interactive-examples', 'copy-paste-code', 'clear-auth-docs', 'rate-limiting-info', 'error-handling-docs'];
const CUSTOMIZATION_SCORED_IDS     = ['built-in-components', 'custom-components', 'custom-css-js', 'white-labeling'];
const DISCOVERABILITY_SCORED_IDS   = ['llms-txt', 'structured-schema', 'crawlability', 'api-ref-quality'];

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
  aiScore: number;            // present out of 3
  apiScore: number;           // present out of 2
  accessScore: number;        // present out of 4
  readabilityScore: number;   // present out of 4
  comprehensiveScore: number; // present out of 4
  aestheticScore: number;     // present out of 6
  developerScore: number;     // present out of 5
  customizationScore:    number; // present out of 4
  discoverabilityScore:  number; // present out of 4
  absentFeatureIds: string[];
  uncertainFeatureIds: string[];
}

export function buildSummary(rows: FeatureRow[]): AnalysisSummary {
  const score = opportunityScore(rows);
  return {
    opportunityScore:   score,
    priority:           priority(score),
    aiScore:            countPresent(rows, AI_SCORED_IDS),
    apiScore:           countPresent(rows, API_SCORED_IDS),
    accessScore:        countPresent(rows, ACCESS_SCORED_IDS),
    readabilityScore:   countPresent(rows, READABILITY_SCORED_IDS),
    comprehensiveScore: countPresent(rows, COMPREHENSIVE_SCORED_IDS),
    aestheticScore:     countPresent(rows, AESTHETIC_SCORED_IDS),
    developerScore:     countPresent(rows, DEVELOPER_SCORED_IDS),
    customizationScore:   countPresent(rows, CUSTOMIZATION_SCORED_IDS),
    discoverabilityScore: countPresent(rows, DISCOVERABILITY_SCORED_IDS),
    absentFeatureIds:    rows.filter((r) => effective(r) === 'absent').map((r) => r.featureId),
    uncertainFeatureIds: rows.filter((r) => effective(r) === 'uncertain').map((r) => r.featureId),
  };
}

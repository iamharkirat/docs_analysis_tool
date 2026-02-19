export type Plan = 'Hobby' | 'Pro' | 'Enterprise';
export type FeatureStatus = 'present' | 'absent' | 'uncertain';
export type FeatureGroup = 'ai' | 'api' | 'access';

export interface Feature {
  featureId: string;
  featureName: string;
  group: FeatureGroup;
  shortTag: string;       // displayed inline in the table column
  plan: Plan;
  description: string;
  talkingPoint: string;
}

// ─── AI READY group (5 features) ─────────────────────────────────────────────
// Displayed tags in column: llms, mcp, chat

// ─── API DOCS group (5 features) ─────────────────────────────────────────────
// Displayed tags in column: play, ws, ui

// ─── SEARCH & ACCESS group (4 features) ──────────────────────────────────────
// Displayed tags in column: srch, domain, auth, pdf

export const FEATURES: Feature[] = [
  // ── AI READY ──────────────────────────────────────────────────────────────
  {
    featureId: 'llm-optimizations',
    featureName: 'LLM Optimizations',
    group: 'ai',
    shortTag: 'llms',
    plan: 'Hobby',
    description: 'llms.txt file + LLM-friendly page variants so AI assistants can accurately reference your docs.',
    talkingPoint: 'As developers use AI coding tools, LLM-optimised docs means your product gets recommended by Cursor, Claude, and Copilot.',
  },
  {
    featureId: 'mcp-server',
    featureName: 'MCP Server',
    group: 'ai',
    shortTag: 'mcp',
    plan: 'Pro',
    description: 'Out-of-the-box Model Context Protocol server that exposes your docs to any MCP-compatible AI client.',
    talkingPoint: 'Cursor, Claude, and other AI IDEs can query your docs natively — zero integration work for you.',
  },
  {
    featureId: 'ai-assistant',
    featureName: 'AI Assistant',
    group: 'ai',
    shortTag: 'chat',
    plan: 'Hobby',
    description: 'Conversational AI chat widget trained on your docs that answers user questions in natural language.',
    talkingPoint: 'An always-on AI assistant deflects repetitive support questions and keeps developers unblocked at 3am.',
  },
  {
    featureId: 'ai-translations',
    featureName: 'AI Translations',
    group: 'ai',
    shortTag: 'i18n',
    plan: 'Enterprise',
    description: 'Automatically translate your documentation into multiple languages using AI, with human-review workflows.',
    talkingPoint: 'Reach global developer audiences without a localisation team — AI translations keep pace with your releases.',
  },
  {
    featureId: 'user-feedback',
    featureName: 'User Feedback',
    group: 'ai',
    shortTag: 'fbk',
    plan: 'Hobby',
    description: 'Thumbs up/down and freeform feedback widgets on every page so users can flag confusing content.',
    talkingPoint: 'Passive feedback collection surfaces exactly which pages frustrate users — without user interviews.',
  },

  // ── API DOCS ───────────────────────────────────────────────────────────────
  {
    featureId: 'api-playground',
    featureName: 'API Playground',
    group: 'api',
    shortTag: 'play',
    plan: 'Hobby',
    description: 'Interactive, in-page API explorer auto-generated from your OpenAPI spec — lets users make real API calls.',
    talkingPoint: 'Developers can test your API in the docs themselves, cutting time-to-first-call dramatically.',
  },
  {
    featureId: 'websockets-realtime',
    featureName: 'Websockets / Real-time',
    group: 'api',
    shortTag: 'ws',
    plan: 'Pro',
    description: 'Live, interactive content blocks in docs — WebSocket demos, real-time data feeds, streaming examples.',
    talkingPoint: 'Real-time docs components let users interact with live APIs directly, massively boosting developer confidence.',
  },
  {
    featureId: 'built-in-components',
    featureName: 'Built-in Components',
    group: 'api',
    shortTag: 'ui',
    plan: 'Hobby',
    description: 'Ready-made UI components — callouts, tabs, cards, accordions, steps — drop into MDX with zero custom code.',
    talkingPoint: 'Your team can ship rich, interactive docs pages in minutes — no React expertise required.',
  },
  {
    featureId: 'custom-css-js',
    featureName: 'Custom CSS & JS',
    group: 'api',
    shortTag: 'css',
    plan: 'Pro',
    description: 'Inject custom stylesheets and scripts to override any visual or behaviour aspect of your docs site.',
    talkingPoint: 'Full CSS/JS access means pixel-perfect brand alignment without forking the framework.',
  },
  {
    featureId: 'white-labeling',
    featureName: 'White Labeling',
    group: 'api',
    shortTag: 'wl',
    plan: 'Enterprise',
    description: 'Remove all "Powered by" branding from footers and UI — a fully owned documentation experience.',
    talkingPoint: 'Enterprise customers expect seamless brand experiences. White-labeling eliminates any third-party footprint.',
  },

  // ── SEARCH & ACCESS ────────────────────────────────────────────────────────
  {
    featureId: 'search',
    featureName: 'Search',
    group: 'access',
    shortTag: 'srch',
    plan: 'Hobby',
    description: 'Full-text, instant search across all documentation pages with keyboard shortcut (Cmd+K) access.',
    talkingPoint: 'Users find answers themselves — reducing inbound support tickets and improving developer experience.',
  },
  {
    featureId: 'custom-domain',
    featureName: 'Custom Domain',
    group: 'access',
    shortTag: 'domain',
    plan: 'Hobby',
    description: 'Serve your docs on your own domain (docs.yourcompany.com) instead of a third-party subdomain.',
    talkingPoint: 'A custom domain is table stakes for professional docs — it keeps your brand front and centre.',
  },
  {
    featureId: 'authentication',
    featureName: 'Authentication',
    group: 'access',
    shortTag: 'auth',
    plan: 'Enterprise',
    description: 'Login wall, SSO, or password protection — restrict who can access your docs.',
    talkingPoint: 'For customer-specific or internal docs, authentication ties access control into your existing IAM.',
  },
  {
    featureId: 'pdf-export',
    featureName: 'PDF Export',
    group: 'access',
    shortTag: 'pdf',
    plan: 'Enterprise',
    description: 'Generate a downloadable, branded PDF of your full documentation or selected sections.',
    talkingPoint: 'Enterprise procurement and compliance teams require offline docs — PDF export unblocks deals.',
  },
];

export const FEATURE_MAP: Record<string, Feature> = Object.fromEntries(
  FEATURES.map((f) => [f.featureId, f])
);

export const AI_FEATURES   = FEATURES.filter((f) => f.group === 'ai');
export const API_FEATURES  = FEATURES.filter((f) => f.group === 'api');
export const ACCESS_FEATURES = FEATURES.filter((f) => f.group === 'access');

// Tags shown inline in each column (top 3 / 3 / 4)
export const AI_DISPLAY_TAGS   = ['llms', 'mcp', 'chat'];
export const API_DISPLAY_TAGS  = ['play', 'ws', 'ui'];
export const ACCESS_DISPLAY_TAGS = ['srch', 'domain', 'auth', 'pdf'];

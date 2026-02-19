export type Plan = 'Hobby' | 'Pro' | 'Enterprise';
export type FeatureStatus = 'present' | 'absent' | 'uncertain';
export type FeatureGroup =
  | 'ai' | 'api' | 'access'
  | 'readability' | 'comprehensive' | 'aesthetic' | 'developer' | 'customization'
  | 'discoverability';

export interface Feature {
  featureId: string;
  featureName: string;
  group: FeatureGroup;
  shortTag: string;       // displayed inline in the table column
  plan: Plan;
  description: string;
  talkingPoint: string;
}

export const FEATURES: Feature[] = [

  // ── AI READY ──────────────────────────────────────────────────────────────
  {
    featureId: 'llm-optimizations',
    featureName: 'LLM Optimizations',
    group: 'ai', shortTag: 'llms', plan: 'Hobby',
    description: 'llms.txt file + LLM-friendly page variants so AI assistants can accurately reference your docs.',
    talkingPoint: 'As developers use AI coding tools, LLM-optimised docs means your product gets recommended by Cursor, Claude, and Copilot.',
  },
  {
    featureId: 'mcp-server',
    featureName: 'MCP Server',
    group: 'ai', shortTag: 'mcp', plan: 'Pro',
    description: 'Out-of-the-box Model Context Protocol server that exposes your docs to any MCP-compatible AI client.',
    talkingPoint: 'Cursor, Claude, and other AI IDEs can query your docs natively — zero integration work for you.',
  },
  {
    featureId: 'ai-assistant',
    featureName: 'AI Assistant',
    group: 'ai', shortTag: 'chat', plan: 'Hobby',
    description: 'Conversational AI chat widget trained on your docs that answers user questions in natural language.',
    talkingPoint: 'An always-on AI assistant deflects repetitive support questions and keeps developers unblocked at 3am.',
  },
  {
    featureId: 'ai-translations',
    featureName: 'AI Translations',
    group: 'ai', shortTag: 'i18n', plan: 'Enterprise',
    description: 'Automatically translate your documentation into multiple languages using AI, with human-review workflows.',
    talkingPoint: 'Reach global developer audiences without a localisation team — AI translations keep pace with your releases.',
  },
  {
    featureId: 'user-feedback',
    featureName: 'User Feedback',
    group: 'ai', shortTag: 'fbk', plan: 'Hobby',
    description: 'Thumbs up/down and freeform feedback widgets on every page so users can flag confusing content.',
    talkingPoint: 'Passive feedback collection surfaces exactly which pages frustrate users — without user interviews.',
  },

  // ── API DOCS ───────────────────────────────────────────────────────────────
  {
    featureId: 'api-playground',
    featureName: 'API Playground',
    group: 'api', shortTag: 'play', plan: 'Hobby',
    description: 'Interactive, in-page API explorer auto-generated from your OpenAPI spec — lets users make real API calls.',
    talkingPoint: 'Developers can test your API in the docs themselves, cutting time-to-first-call dramatically.',
  },
  {
    featureId: 'websockets-realtime',
    featureName: 'Websockets / Real-time',
    group: 'api', shortTag: 'ws', plan: 'Pro',
    description: 'Live, interactive content blocks in docs — WebSocket demos, real-time data feeds, streaming examples.',
    talkingPoint: 'Real-time docs components let users interact with live APIs directly, massively boosting developer confidence.',
  },

  // ── SEARCH & ACCESS ────────────────────────────────────────────────────────
  {
    featureId: 'search',
    featureName: 'Search',
    group: 'access', shortTag: 'srch', plan: 'Hobby',
    description: 'Full-text, instant search across all documentation pages with keyboard shortcut (Cmd+K) access.',
    talkingPoint: 'Users find answers themselves — reducing inbound support tickets and improving developer experience.',
  },
  {
    featureId: 'custom-domain',
    featureName: 'Custom Domain',
    group: 'access', shortTag: 'domain', plan: 'Hobby',
    description: 'Serve your docs on your own domain (docs.yourcompany.com) instead of a third-party subdomain.',
    talkingPoint: 'A custom domain is table stakes for professional docs — it keeps your brand front and centre.',
  },
  {
    featureId: 'authentication',
    featureName: 'Authentication',
    group: 'access', shortTag: 'auth', plan: 'Enterprise',
    description: 'Login wall, SSO, or password protection — restrict who can access your docs.',
    talkingPoint: 'For customer-specific or internal docs, authentication ties access control into your existing IAM.',
  },
  {
    featureId: 'pdf-export',
    featureName: 'PDF Export',
    group: 'access', shortTag: 'pdf', plan: 'Enterprise',
    description: 'Generate a downloadable, branded PDF of your full documentation or selected sections.',
    talkingPoint: 'Enterprise procurement and compliance teams require offline docs — PDF export unblocks deals.',
  },

  // ── READABILITY (Easy to Understand) ──────────────────────────────────────
  {
    featureId: 'clear-explanations',
    featureName: 'Clear Explanations',
    group: 'readability', shortTag: 'clr', plan: 'Hobby',
    description: 'Content uses plain language, avoids jargon, and provides enough context for developers of varying experience levels.',
    talkingPoint: 'Mintlify\'s writing guidelines and structured templates help your team produce clearer docs by default — fewer support tickets, faster onboarding.',
  },
  {
    featureId: 'well-organized-content',
    featureName: 'Well-Organized Content',
    group: 'readability', shortTag: 'org', plan: 'Hobby',
    description: 'Documentation has a logical hierarchy: sidebar navigation, table of contents per page, and consistent section structure.',
    talkingPoint: 'Mintlify\'s opinionated nav and ToC system enforces structure out of the box — no more re-organising markdown folders by hand.',
  },
  {
    featureId: 'good-examples',
    featureName: 'Good Examples',
    group: 'readability', shortTag: 'ex', plan: 'Hobby',
    description: 'Documentation includes diverse, realistic code examples covering common and edge-case scenarios.',
    talkingPoint: 'Mintlify\'s built-in code groups, tabs, and runnable snippets make it easy to ship polished, copy-paste-ready examples.',
  },
  {
    featureId: 'progressive-disclosure',
    featureName: 'Progressive Disclosure',
    group: 'readability', shortTag: 'prog', plan: 'Pro',
    description: 'Content is layered — high-level overviews link to detailed references, and collapsible sections prevent information overload.',
    talkingPoint: 'Mintlify\'s accordions, expandable code blocks, and callout hierarchy let you guide readers from overview to deep-dive naturally.',
  },

  // ── COMPREHENSIVE ─────────────────────────────────────────────────────────
  {
    featureId: 'complete-api-coverage',
    featureName: 'Complete API Coverage',
    group: 'comprehensive', shortTag: 'cov', plan: 'Hobby',
    description: 'Every API endpoint, parameter, and response schema is documented — nothing is left to guesswork.',
    talkingPoint: 'Mintlify auto-generates API reference pages from your OpenAPI spec, ensuring coverage never drifts from your codebase.',
  },
  {
    featureId: 'advanced-use-cases',
    featureName: 'Advanced Use Cases',
    group: 'comprehensive', shortTag: 'adv', plan: 'Pro',
    description: 'Documentation covers real-world advanced scenarios, not just happy-path examples.',
    talkingPoint: 'Mintlify\'s cookbook and guide templates make it easy to publish advanced how-to content that reduces churn among power users.',
  },
  {
    featureId: 'troubleshooting-guides',
    featureName: 'Troubleshooting Guides',
    group: 'comprehensive', shortTag: 'help', plan: 'Hobby',
    description: 'Dedicated sections for FAQs, common errors, and debugging steps are readily accessible.',
    talkingPoint: 'With Mintlify\'s search and AI assistant, developers self-serve even for tricky errors — your support queue stays lean.',
  },
  {
    featureId: 'integration-examples',
    featureName: 'Integration Examples',
    group: 'comprehensive', shortTag: 'intg', plan: 'Pro',
    description: 'Third-party integration guides, SDK examples, and framework-specific walkthroughs are provided.',
    talkingPoint: 'Mintlify\'s tab and multi-language code components make it trivial to show the same integration in Python, Node, and Go side-by-side.',
  },

  // ── AESTHETIC ─────────────────────────────────────────────────────────────
  {
    featureId: 'modern-design',
    featureName: 'Modern Design',
    group: 'aesthetic', shortTag: 'des', plan: 'Pro',
    description: 'The documentation site has a contemporary look that matches modern developer tooling expectations.',
    talkingPoint: 'Mintlify ships with a polished, opinionated default theme that looks great on day one — no design team required.',
  },
  {
    featureId: 'clean-layout',
    featureName: 'Clean Layout',
    group: 'aesthetic', shortTag: 'lay', plan: 'Hobby',
    description: 'Pages are uncluttered, with generous white space and a clear reading area free from intrusive widgets.',
    talkingPoint: 'Mintlify\'s layout is optimised for reading — developers stay focused on your content, not navigating around noise.',
  },
  {
    featureId: 'consistent-branding',
    featureName: 'Consistent Branding',
    group: 'aesthetic', shortTag: 'brd', plan: 'Pro',
    description: 'Docs site colours, typography, and logo align with the company\'s main website and brand guidelines.',
    talkingPoint: 'Mintlify\'s theming system lets you match your exact brand palette and fonts in minutes — docs feel like part of your product.',
  },
  {
    featureId: 'visual-hierarchy',
    featureName: 'Visual Hierarchy',
    group: 'aesthetic', shortTag: 'hier', plan: 'Hobby',
    description: 'Headings, callouts, and content blocks create clear visual priority so readers can scan and locate information quickly.',
    talkingPoint: 'Mintlify\'s heading styles, callout components, and card grids establish clear hierarchy — skimmable docs that developers actually read.',
  },
  {
    featureId: 'code-syntax-highlighting',
    featureName: 'Code Syntax Highlighting',
    group: 'aesthetic', shortTag: 'syn', plan: 'Hobby',
    description: 'Code blocks render with full syntax highlighting and a one-click copy button for all major languages.',
    talkingPoint: 'Mintlify uses Shiki for best-in-class syntax highlighting across 100+ languages — code blocks look beautiful without any config.',
  },
  {
    featureId: 'images-framed',
    featureName: 'Images Have Frames',
    group: 'aesthetic', shortTag: 'img', plan: 'Hobby',
    description: 'Screenshots and diagrams are displayed with consistent framing, borders, or drop shadows that make them stand out.',
    talkingPoint: 'Mintlify\'s Frame component automatically adds polished borders and shadows to screenshots — no manual image editing needed.',
  },

  // ── DEVELOPER FRIENDLY ────────────────────────────────────────────────────
  {
    featureId: 'interactive-examples',
    featureName: 'Interactive Examples',
    group: 'developer', shortTag: 'iex', plan: 'Pro',
    description: 'Code examples are runnable or embeddable (CodeSandbox, StackBlitz, RunKit) directly within the docs.',
    talkingPoint: 'Mintlify supports embedded CodeSandbox and StackBlitz iframes — developers can experiment without leaving your docs.',
  },
  {
    featureId: 'copy-paste-code',
    featureName: 'Copy-Paste Ready Code',
    group: 'developer', shortTag: 'cp', plan: 'Hobby',
    description: 'Every code block has a one-click copy button and snippets work immediately without modification.',
    talkingPoint: 'Mintlify adds copy buttons to all code blocks by default — small UX win that developers notice and love.',
  },
  {
    featureId: 'clear-auth-docs',
    featureName: 'Clear Auth Docs',
    group: 'developer', shortTag: 'adk', plan: 'Hobby',
    description: 'Authentication methods (API keys, OAuth, JWT) are clearly documented with request examples and edge cases.',
    talkingPoint: 'Mintlify\'s API reference generator includes authentication sections automatically from your OpenAPI spec.',
  },
  {
    featureId: 'rate-limiting-info',
    featureName: 'Rate Limiting Info',
    group: 'developer', shortTag: 'rate', plan: 'Hobby',
    description: 'Rate limits, quotas, and throttling behaviour are documented with header names and retry strategies.',
    talkingPoint: 'Mintlify\'s structured callouts and API tables make it easy to surface rate-limit details where developers need them.',
  },
  {
    featureId: 'error-handling-docs',
    featureName: 'Error Handling Docs',
    group: 'developer', shortTag: 'err', plan: 'Hobby',
    description: 'Error codes, HTTP status meanings, and recovery strategies are documented in a dedicated reference.',
    talkingPoint: 'Mintlify\'s tabbed code groups and error-code tables let you present error handling in a scannable, developer-friendly format.',
  },

  // ── DISCOVERABILITY ───────────────────────────────────────────────────────
  {
    featureId: 'llms-txt',
    featureName: 'llms.txt File',
    group: 'discoverability', shortTag: 'llm', plan: 'Hobby',
    description: 'A dedicated /llms.txt file listing key pages and context for LLM crawlers, following the emerging llms.txt standard.',
    talkingPoint: 'Mintlify auto-generates a /llms.txt file so your docs are instantly discoverable by Cursor, Claude, and every AI assistant.',
  },
  {
    featureId: 'structured-schema',
    featureName: 'Structured Schema',
    group: 'discoverability', shortTag: 'schema', plan: 'Hobby',
    description: 'JSON-LD, schema.org markup, and OpenGraph tags that help search engines and AI crawlers understand page content.',
    talkingPoint: 'Mintlify injects structured data and OpenGraph metadata automatically — better SEO and richer AI understanding, zero config.',
  },
  {
    featureId: 'crawlability',
    featureName: 'Crawlability',
    group: 'discoverability', shortTag: 'crawl', plan: 'Hobby',
    description: 'Proper robots.txt, XML sitemap, and canonical URLs so search engines and AI crawlers can index content accurately.',
    talkingPoint: 'Mintlify generates a sitemap.xml and proper robots.txt out of the box — your docs surface in search results from day one.',
  },
  {
    featureId: 'api-ref-quality',
    featureName: 'API Reference Quality',
    group: 'discoverability', shortTag: 'aref', plan: 'Hobby',
    description: 'API reference pages include full parameter tables, typed schemas, request/response examples, and status codes for every endpoint.',
    talkingPoint: 'Mintlify auto-generates complete API reference from your OpenAPI spec — parameters, examples, and error codes, always in sync.',
  },

  // ── CUSTOMIZATION (image 5) ────────────────────────────────────────────────
  {
    featureId: 'built-in-components',
    featureName: 'Built-in Components',
    group: 'customization', shortTag: 'ui', plan: 'Hobby',
    description: 'Ready-made UI components — callouts, tabs, cards, accordions, steps — drop into MDX with zero custom code.',
    talkingPoint: 'Your team can ship rich, interactive docs pages in minutes — no React expertise required.',
  },
  {
    featureId: 'custom-components',
    featureName: 'Custom Components',
    group: 'customization', shortTag: 'cmp', plan: 'Pro',
    description: 'Bring your own React/MDX components to extend the docs with bespoke interactivity and brand-specific widgets.',
    talkingPoint: 'Mintlify supports full custom MDX components — your team can embed any React widget without platform restrictions.',
  },
  {
    featureId: 'custom-css-js',
    featureName: 'Custom CSS & JS',
    group: 'customization', shortTag: 'css', plan: 'Pro',
    description: 'Inject custom stylesheets and scripts to override any visual or behaviour aspect of your docs site.',
    talkingPoint: 'Full CSS/JS access means pixel-perfect brand alignment without forking the framework.',
  },
  {
    featureId: 'white-labeling',
    featureName: 'White Labeling',
    group: 'customization', shortTag: 'wl', plan: 'Enterprise',
    description: 'Remove all "Powered by" branding from footers and UI — a fully owned documentation experience.',
    talkingPoint: 'Enterprise customers expect seamless brand experiences. White-labeling eliminates any third-party footprint.',
  },
];

export const FEATURE_MAP: Record<string, Feature> = Object.fromEntries(
  FEATURES.map((f) => [f.featureId, f])
);

export const DISCOVERABILITY_FEATURES = FEATURES.filter((f) => f.group === 'discoverability');
export const AI_FEATURES           = FEATURES.filter((f) => f.group === 'ai');
export const API_FEATURES          = FEATURES.filter((f) => f.group === 'api');
export const ACCESS_FEATURES       = FEATURES.filter((f) => f.group === 'access');
export const READABILITY_FEATURES  = FEATURES.filter((f) => f.group === 'readability');
export const COMPREHENSIVE_FEATURES = FEATURES.filter((f) => f.group === 'comprehensive');
export const AESTHETIC_FEATURES    = FEATURES.filter((f) => f.group === 'aesthetic');
export const DEVELOPER_FEATURES    = FEATURES.filter((f) => f.group === 'developer');
export const CUSTOMIZATION_FEATURES = FEATURES.filter((f) => f.group === 'customization');

// Tags shown inline in each dashboard column
export const AI_DISPLAY_TAGS            = ['llms', 'mcp', 'chat'];
export const API_DISPLAY_TAGS           = ['play', 'ws'];
export const ACCESS_DISPLAY_TAGS        = ['srch', 'domain', 'auth', 'pdf'];
export const READABILITY_DISPLAY_TAGS   = ['clr', 'org', 'ex', 'prog'];
export const COMPREHENSIVE_DISPLAY_TAGS = ['cov', 'adv', 'help', 'intg'];
export const AESTHETIC_DISPLAY_TAGS     = ['des', 'lay', 'syn', 'hier'];
export const DEVELOPER_DISPLAY_TAGS     = ['iex', 'cp', 'rate', 'err'];
export const CUSTOM_DISPLAY_TAGS           = ['ui', 'cmp', 'css', 'wl'];
export const DISCOVERABILITY_DISPLAY_TAGS  = ['llm', 'schema', 'crawl', 'aref'];

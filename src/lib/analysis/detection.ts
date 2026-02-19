import { FEATURES } from '../features';
import type { CrawlPage, CrawlResult } from './crawler';
import type { FeatureRow } from '../data/storage';
import type { FeatureStatus } from '../features';

// ── Utilities ─────────────────────────────────────────────────────────────────

function combinedHtml(pages: CrawlPage[]): string {
  return pages.map((p) => p.html).join('\n');
}

function allScripts(pages: CrawlPage[]): string {
  return pages.flatMap((p) => p.scripts).join('\n');
}

function allUrls(pages: CrawlPage[]): string[] {
  return pages.map((p) => p.url);
}

function has(text: string, patterns: (string | RegExp)[]): boolean {
  const lower = text.toLowerCase();
  return patterns.some((p) =>
    typeof p === 'string' ? lower.includes(p.toLowerCase()) : p.test(text)
  );
}

// ── Platform detection ────────────────────────────────────────────────────────

export function detectPlatform(pages: CrawlPage[]): string {
  if (pages.length === 0) return 'Unknown';
  const html    = combinedHtml(pages);
  const scripts = allScripts(pages);
  const startHost = (() => {
    try { return new URL(pages[0].url).hostname; } catch { return ''; }
  })();

  if (startHost.endsWith('gitbook.io') || startHost.endsWith('gitbook.com') || has(html, ['gitbook']))
    return 'GitBook';
  if (startHost.includes('confluence') || startHost.includes('atlassian') || has(html, ['atlassian', 'confluence-page']))
    return 'Confluence';
  if (startHost.endsWith('readme.io') || startHost.endsWith('readme.com') || has(scripts, ['readme.io', 'readme-api']))
    return 'ReadMe';
  if (startHost.endsWith('notion.so') || has(html, ['notion-page']))
    return 'Notion';
  if (has(scripts, ['docusaurus']) || has(html, ['docusaurus']))
    return 'Docusaurus';
  if (has(scripts, ['vitepress', '__vitepress']) || has(html, ['vitepress']))
    return 'VitePress';
  if (has(html, ['mkdocs', 'md-footer', 'md-header']))
    return 'MkDocs';
  if (has(html, ['sphinx', 'sphinxdoc', 'rst-content']))
    return 'Sphinx';
  if (has(html, ['mintlify', 'data-mintlify']) || has(scripts, ['mintlify']))
    return 'Mintlify';
  if (has(html, ['nextra', '_nextra']) || has(scripts, ['nextra']))
    return 'Nextra';
  return 'Custom';
}

// ── Per-feature detection ─────────────────────────────────────────────────────

interface DetectionResult {
  status: FeatureStatus;
  confidence: number;
}

function detect(pages: CrawlPage[], featureId: string): DetectionResult {
  const html    = combinedHtml(pages);
  const scripts = allScripts(pages);
  const urls    = allUrls(pages);

  switch (featureId) {

    // ── AI READY ────────────────────────────────────────────────────────────

    case 'llm-optimizations': {
      const found = urls.some((u) => u.endsWith('llms.txt')) || has(html, ['llms.txt', 'llm.txt', 'x-robots-tag']);
      return found ? { status: 'present', confidence: 90 } : { status: 'absent', confidence: 65 };
    }

    case 'mcp-server': {
      const found = has(html, ['model context protocol', 'mcp server', 'mcp-server']) ||
        urls.some((u) => u.includes('/mcp'));
      return found ? { status: 'present', confidence: 80 } : { status: 'absent', confidence: 60 };
    }

    case 'ai-assistant': {
      const found =
        has(html, ['data-mintlify-assistant', 'mintlify-assistant', 'ask ai', 'ai chat', 'chat with docs', /data-assistant/i]) ||
        has(scripts, ['assistant', 'ai-widget', 'chat-widget', 'inkeep', 'kapa.ai', 'mendable']);
      return found ? { status: 'present', confidence: 80 } : { status: 'uncertain', confidence: 45 };
    }

    case 'ai-translations': {
      const hasLangPaths = pages.some((p) => {
        try { return /^\/[a-z]{2}(-[A-Z]{2})?\//.test(new URL(p.url).pathname); }
        catch { return false; }
      });
      const found = has(html, ['language selector', 'lang-switcher', /select.*language/i]) || hasLangPaths;
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 40 };
    }

    case 'user-feedback': {
      const found = has(html, ['was this helpful', 'thumbs up', 'thumbs down', 'rate this page', '👍', '👎', /helpful.*button/i, 'feedback']);
      return found ? { status: 'present', confidence: 80 } : { status: 'absent', confidence: 65 };
    }

    // ── API DOCS ─────────────────────────────────────────────────────────────

    case 'api-playground': {
      const found =
        has(html, ['api-playground', 'id="playground"', 'openapi', 'swagger-ui', 'try it', 'send request', 'run request']) ||
        has(scripts, ['swagger', 'openapi', 'api-playground', 'scalar', 'redoc']);
      return found ? { status: 'present', confidence: 85 } : { status: 'absent', confidence: 75 };
    }

    case 'websockets-realtime': {
      const found =
        has(html, ['websocket', 'web socket', 'socket.io', 'real-time', 'realtime', 'eventsource', 'server-sent', 'live demo', 'interactive demo']) ||
        has(scripts, ['socket.io', 'websocket', 'sse', 'pusher', 'ably']);
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 40 };
    }

    // ── SEARCH & ACCESS ──────────────────────────────────────────────────────

    case 'search': {
      const found = has(html, [
        'type="search"', 'placeholder="search', 'cmd+k', 'ctrl+k', 'cmdk',
        'docsearch', 'algolia', /search.*input/i, 'search-bar', 'searchbar',
      ]);
      return found ? { status: 'present', confidence: 85 } : { status: 'absent', confidence: 70 };
    }

    case 'custom-domain': {
      const startHost = (() => {
        try { return new URL(pages[0]?.url || '').hostname; } catch { return ''; }
      })();
      const THIRD_PARTY = ['gitbook.io', 'readme.io', 'notion.so', 'confluence.com', 'atlassian.net', 'gitbook.com', 'stoplight.io', 'readme.com'];
      return THIRD_PARTY.some((h) => startHost.endsWith(h))
        ? { status: 'absent', confidence: 95 }
        : { status: 'present', confidence: 80 };
    }

    case 'authentication': {
      const hasAuthWall = pages.some((p) => p.statusCode === 401 || p.statusCode === 403);
      const found =
        hasAuthWall ||
        has(html, ['type="password"', 'enter password', 'password protected', 'sign in to', 'log in to view']) ||
        has(scripts, ['auth0', 'okta', 'cognito', 'saml']);
      return found ? { status: 'present', confidence: 85 } : { status: 'absent', confidence: 70 };
    }

    case 'pdf-export': {
      const found = has(html, ['download as pdf', 'export as pdf', 'download pdf', 'export pdf', 'print to pdf']);
      return found ? { status: 'present', confidence: 75 } : { status: 'absent', confidence: 65 };
    }

    // ── READABILITY (Easy to Understand) ────────────────────────────────────

    case 'clear-explanations': {
      const hasGettingStarted = urls.some((u) => /getting.started|quickstart|introduction|overview/i.test(u));
      const hasGlossary = has(html, ['glossary', 'terminology', 'definitions']);
      const found = hasGettingStarted || hasGlossary;
      return found ? { status: 'present', confidence: 60 } : { status: 'uncertain', confidence: 35 };
    }

    case 'well-organized-content': {
      const hasToC = has(html, ['table of contents', 'on this page', 'in this article', 'toc']);
      const hasSidebar = has(html, ['sidebar', 'sidenav', 'side-nav', 'nav-left']);
      const found = hasToC || hasSidebar;
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 40 };
    }

    case 'good-examples': {
      const codeBlockCount = (html.match(/<code|<pre/gi) || []).length;
      const hasExamples = has(html, ['example', 'sample code', 'demo', 'tutorial', 'walkthrough', 'cookbook', 'recipe']);
      const found = codeBlockCount > 5 || hasExamples;
      return found ? { status: 'present', confidence: 70 } : { status: 'uncertain', confidence: 40 };
    }

    case 'progressive-disclosure': {
      const found = has(html, ['accordion', 'collaps', 'expand', '<details', '<summary', 'show more', 'read more', 'spoiler']);
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 40 };
    }

    // ── COMPREHENSIVE ────────────────────────────────────────────────────────

    case 'complete-api-coverage': {
      const hasApiRef = urls.some((u) => /api.?reference|api.?docs|reference\/api|endpoints/i.test(u));
      const hasApiMarkers = has(html, ['openapi', 'swagger', 'api reference', 'endpoint', 'parameters', 'response schema']);
      const found = hasApiRef || hasApiMarkers;
      return found ? { status: 'present', confidence: 70 } : { status: 'uncertain', confidence: 40 };
    }

    case 'advanced-use-cases': {
      const found = has(html, ['advanced', 'use case', 'how-to', 'how to', 'guide', 'cookbook', 'recipes', 'best practice']) ||
        urls.some((u) => /advanced|use.?cases|guides|cookbook/i.test(u));
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 40 };
    }

    case 'troubleshooting-guides': {
      const found = has(html, ['troubleshoot', 'faq', 'frequently asked', 'common issue', 'known issue', 'debugging', 'error code']) ||
        urls.some((u) => /troubleshoot|faq|debug|errors/i.test(u));
      return found ? { status: 'present', confidence: 75 } : { status: 'absent', confidence: 55 };
    }

    case 'integration-examples': {
      const found = has(html, ['integration', 'third-party', 'connect with', 'works with', 'plugin', 'sdk', 'library', 'framework']) ||
        urls.some((u) => /integration|sdk|library|plugin/i.test(u));
      return found ? { status: 'present', confidence: 70 } : { status: 'uncertain', confidence: 40 };
    }

    // ── AESTHETIC ────────────────────────────────────────────────────────────

    case 'modern-design': {
      const modernFrameworks = has(scripts, ['mintlify', 'docusaurus', 'vitepress', 'nextra', 'gitbook']);
      const hasModernCss = has(html, ['tailwind', 'radix', 'shadcn', 'inter font', 'geist']);
      return (modernFrameworks || hasModernCss)
        ? { status: 'present', confidence: 65 }
        : { status: 'uncertain', confidence: 35 };
    }

    case 'clean-layout': {
      const hasClutter = has(html, ['intercom-container', 'drift-widget', 'hubspot-messages', 'banner-popup']);
      return hasClutter
        ? { status: 'uncertain', confidence: 40 }
        : { status: 'uncertain', confidence: 40 };
    }

    case 'consistent-branding': {
      const hasLogo = has(html, ['logo', 'brand-logo', 'site-logo']);
      const hasFavicon = has(html, ['favicon', 'apple-touch-icon']);
      const hasThemeColor = has(html, ['theme-color', 'brand-color', 'primary-color']);
      const found = hasLogo && (hasFavicon || hasThemeColor);
      return found ? { status: 'present', confidence: 55 } : { status: 'uncertain', confidence: 35 };
    }

    case 'visual-hierarchy': {
      const hasH1 = has(html, ['<h1']);
      const hasH2 = has(html, ['<h2']);
      const hasH3 = has(html, ['<h3']);
      const hasCallouts = has(html, ['callout', 'admonition', 'note class', 'warning class', 'tip class', 'info class']);
      const found = hasH1 && hasH2 && (hasH3 || hasCallouts);
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 40 };
    }

    case 'code-syntax-highlighting': {
      const found =
        has(html, ['hljs', 'highlight.js', 'prismjs', 'shiki', 'language-javascript', 'language-python', 'language-bash', 'code-block']) ||
        has(scripts, ['highlight.js', 'prism', 'shiki', 'hljs']);
      return found ? { status: 'present', confidence: 80 } : { status: 'uncertain', confidence: 40 };
    }

    case 'images-framed': {
      const hasImages = has(html, ['<img ', '<figure', 'screenshot', 'diagram', '<picture']);
      const hasFraming = has(html, ['frame', 'border-radius', 'box-shadow', 'img-border']);
      return hasImages
        ? (hasFraming ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 45 })
        : { status: 'uncertain', confidence: 35 };
    }

    // ── DEVELOPER FRIENDLY ───────────────────────────────────────────────────

    case 'interactive-examples': {
      const found =
        has(html, ['codepen.io', 'codesandbox.io', 'stackblitz.com', 'runkit', 'replit', 'live demo', 'run in browser', 'interactive']) ||
        has(scripts, ['codepen', 'codesandbox', 'stackblitz', 'runkit']);
      return found ? { status: 'present', confidence: 75 } : { status: 'absent', confidence: 60 };
    }

    case 'copy-paste-code': {
      const found =
        has(html, ['copy', 'clipboard', 'btn-copy', 'copy-code', 'copy-button', 'copybutton', 'data-copy', 'copy snippet']) ||
        has(scripts, ['clipboard', 'copy-to-clipboard', 'prism-copy']);
      return found ? { status: 'present', confidence: 80 } : { status: 'uncertain', confidence: 45 };
    }

    case 'clear-auth-docs': {
      const found = has(html, [
        'api key', 'api_key', 'bearer token', 'authorization header', 'oauth', 'authenticate',
        'credentials', 'secret key', 'x-api-key', 'authorization:',
      ]);
      return found ? { status: 'present', confidence: 70 } : { status: 'uncertain', confidence: 40 };
    }

    case 'rate-limiting-info': {
      const found = has(html, ['rate limit', 'rate-limit', 'ratelimit', 'throttl', 'requests per', 'quota', 'x-ratelimit', 'too many requests']);
      return found ? { status: 'present', confidence: 80 } : { status: 'absent', confidence: 65 };
    }

    case 'error-handling-docs': {
      const found = has(html, [
        'error code', 'error response', 'status code', 'http status', '4xx', '5xx',
        'error handling', 'exception', 'fault code', 'error message',
      ]);
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 45 };
    }

    // ── CUSTOMIZATION (image 5) ──────────────────────────────────────────────

    // ── DISCOVERABILITY ──────────────────────────────────────────────────────

    case 'llms-txt': {
      const hasFile = urls.some((u) => u.includes('llms.txt'));
      const hasRef  = has(html, ['llms.txt', '/llms.txt', 'llms-txt']);
      return (hasFile || hasRef)
        ? { status: 'present', confidence: 90 }
        : { status: 'absent',  confidence: 75 };
    }

    case 'structured-schema': {
      const hasJsonLd    = has(html, ['application/ld+json', 'schema.org', '"@context"', '"@type"']);
      const hasOpenGraph = has(html, ['og:title', 'og:description', 'og:type', 'property="og:']);
      const hasTwitter   = has(html, ['twitter:card', 'name="twitter:']);
      const found = hasJsonLd || (hasOpenGraph && hasTwitter);
      return found ? { status: 'present', confidence: 85 } : { status: 'absent', confidence: 70 };
    }

    case 'crawlability': {
      const hasSitemap  = urls.some((u) => u.includes('sitemap')) || has(html, ['sitemap.xml', 'sitemap_index']);
      const hasRobots   = has(html, ['robots.txt']) || urls.some((u) => u.includes('robots.txt'));
      const hasCanonical = has(html, ['rel="canonical"', "rel='canonical'"]);
      const hasNoIndex  = has(html, ['noindex', 'nofollow', 'x-robots-tag: noindex']);
      if (hasNoIndex) return { status: 'absent', confidence: 85 };
      const found = hasSitemap || hasCanonical;
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 40 };
    }

    case 'api-ref-quality': {
      const hasSpec      = has(html, ['openapi', 'swagger', 'api reference', 'api-reference']);
      const hasParams    = has(html, ['parameters', 'request body', 'requestbody', 'query param', 'path param', 'header param']);
      const hasResponses = has(html, ['response', '200 ok', '201 created', '400 bad', '401 unauthorized', '422', 'status code']);
      const hasExamples  = has(html, ['example request', 'example response', 'curl', '"curl"', 'authorization:']);
      const score = [hasSpec, hasParams, hasResponses, hasExamples].filter(Boolean).length;
      if (score >= 3) return { status: 'present',   confidence: 85 };
      if (score >= 1) return { status: 'uncertain', confidence: 50 };
      return               { status: 'absent',    confidence: 60 };
    }

    // ── CUSTOMIZATION ────────────────────────────────────────────────────────

    case 'built-in-components': {
      const found = has(html, ['callout', 'admonition', 'accordion', 'tab-panel', 'code-group', 'steps', 'card-group', 'note class', 'tip class', 'warning class']);
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 40 };
    }

    case 'custom-components': {
      const found =
        has(html, ['custom component', 'mdx', 'react component', 'custom mdx', 'component library', 'ui component', 'import ', 'from \'react\'']) ||
        has(scripts, ['react', 'mdx']);
      return found ? { status: 'present', confidence: 60 } : { status: 'uncertain', confidence: 35 };
    }

    case 'custom-css-js': {
      const found =
        has(html, ['custom.css', 'custom.js', 'theme.css', '_override', 'user-styles']) ||
        has(scripts, ['custom-script', 'inject']);
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 35 };
    }

    case 'white-labeling': {
      const hasWatermark = has(html, ['powered by', 'built with gitbook', 'built with readme', 'powered by mintlify', 'built with mintlify']);
      return hasWatermark ? { status: 'absent', confidence: 85 } : { status: 'uncertain', confidence: 45 };
    }

    default:
      return { status: 'uncertain', confidence: 30 };
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export function runDetectionEngine(crawlResult: CrawlResult): FeatureRow[] {
  return FEATURES.map((feature) => {
    const { status, confidence } = detect(crawlResult.pages, feature.featureId);
    return {
      featureId: feature.featureId,
      featureName: feature.featureName,
      category: feature.group,
      plan: feature.plan,
      status,
      confidence,
      overridden: false,
      overrideValue: '' as const,
      talkingPoint: feature.talkingPoint,
    };
  });
}

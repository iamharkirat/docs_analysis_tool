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

    case 'built-in-components': {
      const found = has(html, ['callout', 'admonition', 'accordion', 'tab-panel', 'code-group', 'steps', 'card-group', 'note class', 'tip class', 'warning class']);
      return found ? { status: 'present', confidence: 75 } : { status: 'uncertain', confidence: 40 };
    }

    case 'custom-css-js': {
      const found = has(html, ['custom.css', 'custom.js', 'theme.css', '_override']) ||
        has(scripts, ['custom-script', 'inject']);
      return found ? { status: 'present', confidence: 65 } : { status: 'uncertain', confidence: 35 };
    }

    case 'white-labeling': {
      const hasWatermark = has(html, ['powered by', 'built with gitbook', 'built with readme', 'powered by mintlify', 'built with mintlify']);
      return hasWatermark ? { status: 'absent', confidence: 85 } : { status: 'uncertain', confidence: 45 };
    }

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

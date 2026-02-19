import { chromium } from 'playwright';

export interface CrawlPage {
  url: string;
  html: string;
  scripts: string[];
  links: string[];
  meta: Record<string, string>;
  statusCode: number;
}

export interface CrawlResult {
  pages: CrawlPage[];
  startUrl: string;
  crawledAt: string;
}

export type ProgressCallback = (msg: string, pagesVisited: number, totalQueued: number) => void;

// ── Robots.txt ────────────────────────────────────────────────────────────────

async function fetchRobotsTxt(baseUrl: string): Promise<Set<string>> {
  const disallowed = new Set<string>();
  try {
    const url = new URL('/robots.txt', baseUrl).toString();
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return disallowed;
    const text = await res.text();
    let applicable = false;
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.toLowerCase().startsWith('user-agent:')) {
        const agent = trimmed.slice(11).trim();
        applicable = agent === '*' || agent.toLowerCase().includes('bot');
      }
      if (applicable && trimmed.toLowerCase().startsWith('disallow:')) {
        const p = trimmed.slice(9).trim();
        if (p) disallowed.add(p);
      }
    }
  } catch {
    // robots.txt unreachable — proceed
  }
  return disallowed;
}

function isDisallowed(pathname: string, disallowedPaths: Set<string>): boolean {
  for (const dp of disallowedPaths) {
    if (pathname.startsWith(dp)) return true;
  }
  return false;
}

// ── BFS crawler ───────────────────────────────────────────────────────────────

const BINARY_EXT = /\.(png|jpg|jpeg|gif|svg|ico|pdf|zip|woff|woff2|ttf|mp4|webm)$/i;

export async function crawlDocs(
  startUrl: string,
  onProgress?: ProgressCallback,
  maxPages = 50
): Promise<CrawlResult> {
  const base = new URL(startUrl);
  const origin = base.origin;
  const disallowedPaths = await fetchRobotsTxt(origin);

  const visited = new Set<string>();
  const queue: string[] = [startUrl];
  const pages: CrawlPage[] = [];

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'MintlifyGapBot/1.0 (internal sales tool)',
    ignoreHTTPSErrors: true,
  });

  try {
    while (queue.length > 0 && pages.length < maxPages) {
      const url = queue.shift()!;
      if (visited.has(url)) continue;
      visited.add(url);

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(url);
      } catch {
        continue;
      }

      if (parsedUrl.origin !== origin) continue;
      if (isDisallowed(parsedUrl.pathname, disallowedPaths)) continue;
      if (BINARY_EXT.test(parsedUrl.pathname)) continue;

      onProgress?.(`Crawling ${url}`, pages.length, queue.length + visited.size);

      const page = await context.newPage();
      try {
        const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        const statusCode = response?.status() ?? 200;

        await page.waitForTimeout(800);

        const html = await page.content();
        const scripts = await page.$$eval('script[src]', (els) =>
          (els as HTMLScriptElement[]).map((el) => el.src)
        );
        const hrefs = await page.$$eval('a[href]', (els) =>
          (els as HTMLAnchorElement[]).map((el) => el.href)
        );
        const meta = await page.$$eval('meta', (els) => {
          const result: Record<string, string> = {};
          for (const el of els as HTMLMetaElement[]) {
            const name = el.getAttribute('name') || el.getAttribute('property') || '';
            const content = el.getAttribute('content') || '';
            if (name) result[name] = content;
          }
          return result;
        });

        const filteredLinks: string[] = [];
        for (const href of hrefs) {
          try {
            const u = new URL(href);
            if (u.origin === origin) {
              const clean = `${u.origin}${u.pathname}`;
              if (!visited.has(clean) && !queue.includes(clean)) {
                filteredLinks.push(clean);
                queue.push(clean);
              }
            }
          } catch { /* malformed href */ }
        }

        pages.push({ url, html, scripts, links: filteredLinks, meta, statusCode });
      } catch {
        pages.push({ url, html: '', scripts: [], links: [], meta: {}, statusCode: 0 });
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }

  return { pages, startUrl, crawledAt: new Date().toISOString() };
}

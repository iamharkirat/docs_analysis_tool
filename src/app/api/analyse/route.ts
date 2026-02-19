import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { createJob, updateJob } from '@/lib/data/jobs';
import { slugify, writeMeta, writeReport, deleteOldMeta } from '@/lib/data/storage';
import { crawlDocs } from '@/lib/analysis/crawler';
import { runDetectionEngine, detectPlatform } from '@/lib/analysis/detection';
import { buildSummary } from '@/lib/analysis/recommend';
import type { MetaFile } from '@/lib/data/storage';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { companyName, docsUrl } = body as { companyName: string; docsUrl: string };

  if (!companyName || !docsUrl) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(docsUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  const jobId     = randomUUID();
  const slug      = slugify(companyName);
  const now       = new Date();
  const timestamp = now.toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '-');

  createJob(jobId);

  // Fire-and-forget async crawl
  (async () => {
    try {
      updateJob(jobId, { status: 'crawling', message: 'Starting crawl…' });

      const crawlResult = await crawlDocs(
        parsedUrl.toString(),
        (msg, pagesVisited, totalQueued) => updateJob(jobId, { message: msg, pagesVisited, totalQueued })
      );

      updateJob(jobId, {
        status: 'detecting',
        message: `Crawled ${crawlResult.pages.length} pages. Running detection…`,
        pagesVisited: crawlResult.pages.length,
      });

      const rows    = runDetectionEngine(crawlResult);
      const summary = buildSummary(rows);
      const platform = detectPlatform(crawlResult.pages);

      const meta: MetaFile = {
        companyName,
        docsUrl,
        date: new Date().toISOString(),
        opportunityScore: summary.opportunityScore,
        priority: summary.priority,
        platform,
        slug,
        timestamp,
        shareToken: randomUUID(),
        totalFeatures: rows.length,
        presentCount:   rows.filter((r) => r.status === 'present').length,
        absentCount:    rows.filter((r) => r.status === 'absent').length,
        uncertainCount: rows.filter((r) => r.status === 'uncertain').length,
        aiScore:            summary.aiScore,
        apiScore:           summary.apiScore,
        accessScore:        summary.accessScore,
        readabilityScore:   summary.readabilityScore,
        comprehensiveScore: summary.comprehensiveScore,
        aestheticScore:     summary.aestheticScore,
        developerScore:     summary.developerScore,
        customizationScore:   summary.customizationScore,
        discoverabilityScore: summary.discoverabilityScore,
        absentFeatureIds:    summary.absentFeatureIds,
        uncertainFeatureIds: summary.uncertainFeatureIds,
      };

      deleteOldMeta(slug);
      writeReport(slug, timestamp, rows);
      writeMeta(slug, timestamp, meta);

      updateJob(jobId, {
        status: 'done',
        message: 'Analysis complete',
        companySlug: slug,
        timestamp,
        pagesVisited: crawlResult.pages.length,
      });
    } catch (err) {
      updateJob(jobId, {
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
        message: 'Analysis failed',
      });
    }
  })();

  return NextResponse.json({ jobId, slug, timestamp });
}

import { NextRequest, NextResponse } from 'next/server';
import { getJob, pruneOldJobs } from '@/lib/data/jobs';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { jobId: string } }
) {
  pruneOldJobs();
  const job = getJob(params.jobId);
  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  return NextResponse.json(job);
}

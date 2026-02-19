import { NextRequest, NextResponse } from 'next/server';
import { readReport, readMeta } from '@/lib/data/storage';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string; timestamp: string } }
) {
  try {
    const [rows, meta] = await Promise.all([
      readReport(params.slug, params.timestamp),
      readMeta(params.slug, params.timestamp),
    ]);
    return NextResponse.json({ rows, meta });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
}

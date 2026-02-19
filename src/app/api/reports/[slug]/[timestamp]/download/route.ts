import { NextRequest, NextResponse } from 'next/server';
import { reportPath } from '@/lib/data/storage';
import fs from 'fs';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string; timestamp: string } }
) {
  const filePath = reportPath(params.slug, params.timestamp);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
  const csv = fs.readFileSync(filePath, 'utf-8');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="gap-report-${params.slug}-${params.timestamp}.csv"`,
    },
  });
}

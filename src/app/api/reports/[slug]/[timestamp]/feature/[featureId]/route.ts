import { NextRequest, NextResponse } from 'next/server';
import { updateFeatureRow } from '@/lib/data/storage';
import type { FeatureStatus } from '@/lib/features';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string; timestamp: string; featureId: string } }
) {
  try {
    const { status } = await req.json() as { status: FeatureStatus };
    if (!['present', 'absent', 'uncertain'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    updateFeatureRow(params.slug, params.timestamp, params.featureId, status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { readAllMeta } from '@/lib/data/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(readAllMeta());
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

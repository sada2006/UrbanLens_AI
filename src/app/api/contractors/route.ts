import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const contractors = db.getContractors();
    return NextResponse.json({ success: true, data: contractors });
  } catch (error) {
    console.error('Error fetching contractors:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch contractors' }, { status: 500 });
  }
}

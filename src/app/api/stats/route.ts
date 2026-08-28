import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = db.getStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error getting stats:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve stats' }, { status: 500 });
  }
}

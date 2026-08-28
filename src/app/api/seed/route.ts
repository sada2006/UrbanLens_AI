import { NextResponse } from 'next/server';
import { resetDatabase } from '@/lib/db';

export async function POST() {
  try {
    const data = resetDatabase();
    return NextResponse.json({
      success: true,
      message: 'Demo database re-seeded successfully',
      stats: {
        complaints: data.complaints.length,
        contractors: data.contractors.length,
        workOrders: data.workOrders.length,
        verifications: data.verifications.length,
      },
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json({ success: false, error: 'Database seed failed' }, { status: 500 });
  }
}

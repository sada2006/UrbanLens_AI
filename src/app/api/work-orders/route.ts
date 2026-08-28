import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contractorId = searchParams.get('contractorId') || undefined;

    const workOrders = db.getWorkOrders(contractorId);
    const complaints = db.getComplaints();
    const verifications = db.getVerifications();

    // Enrich work orders with full complaint details & verification result
    const enriched = workOrders.map((wo) => {
      const complaint = complaints.find((c) => c.id === wo.complaint_id);
      const verification = verifications.find((v) => v.work_order_id === wo.id);
      return {
        ...wo,
        complaint,
        verification,
      };
    });

    return NextResponse.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    console.error('Error fetching work orders:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch work orders' }, { status: 500 });
  }
}

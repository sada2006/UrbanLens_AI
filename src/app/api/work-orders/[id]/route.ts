import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyRoadRepair } from '@/services/verification-engine';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const workOrderId = decodeURIComponent(params.id);
    const body = await request.json();
    const { action, completionImage, completionFilename, notes } = body;

    const workOrders = db.getWorkOrders();
    const order = workOrders.find((w) => w.id === workOrderId);

    if (!order) {
      return NextResponse.json({ success: false, error: 'Work order not found' }, { status: 404 });
    }

    const complaint = db.getComplaintById(order.complaint_id);
    if (!complaint) {
      return NextResponse.json({ success: false, error: 'Linked complaint not found' }, { status: 404 });
    }

    if (action === 'ACCEPT') {
      const updatedOrder = db.updateWorkOrder(workOrderId, { status: 'Accepted' });
      db.updateComplaint(complaint.id, { status: 'Assigned' });
      return NextResponse.json({ success: true, message: 'Work order accepted', data: updatedOrder });
    }

    if (action === 'START_REPAIR') {
      const updatedOrder = db.updateWorkOrder(workOrderId, {
        status: 'Repairing',
        started_at: new Date().toISOString(),
        notes: notes || order.notes,
      });
      db.updateComplaint(complaint.id, { status: 'Repairing' });
      return NextResponse.json({ success: true, message: 'Repair underway', data: updatedOrder });
    }

    if (action === 'SUBMIT_COMPLETION') {
      if (!completionImage) {
        return NextResponse.json(
          { success: false, error: 'Completion image is required for verification' },
          { status: 400 }
        );
      }

      // Run AI Repair Verification
      const verification = verifyRoadRepair({
        workOrderId,
        complaintId: complaint.id,
        beforeImage: complaint.image_url,
        afterImage: completionImage,
        contractorNotes: notes,
        afterFilename: completionFilename,
      });

      db.addVerification(verification);

      const isVerified = verification.verification_result === 'VERIFIED';

      const updatedOrder = db.updateWorkOrder(workOrderId, {
        status: isVerified ? 'Completed' : 'Failed',
        completed_at: new Date().toISOString(),
        completion_image: completionImage,
        notes: notes || order.notes,
      });

      db.updateComplaint(complaint.id, {
        status: isVerified ? 'Completed' : 'Repairing',
      });

      return NextResponse.json({
        success: true,
        message: isVerified ? 'Repair verified and marked completed!' : 'Repair verification failed',
        data: {
          workOrder: updatedOrder,
          verification,
        },
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error updating work order:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

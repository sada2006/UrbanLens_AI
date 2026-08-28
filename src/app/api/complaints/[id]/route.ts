import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { WorkOrder } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const complaintId = decodeURIComponent(params.id);
    const complaint = db.getComplaintById(complaintId);

    if (!complaint) {
      return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: complaint });
  } catch (error) {
    console.error('Error fetching complaint details:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const complaintId = decodeURIComponent(params.id);
    const body = await request.json();
    const { action, contractorId: requestedContractorId, notes } = body;

    const existing = db.getComplaintById(complaintId);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Complaint not found' }, { status: 404 });
    }

    if (action === 'APPROVE') {
      const updated = db.updateComplaint(complaintId, { status: 'Approved' });
      return NextResponse.json({ success: true, message: 'Complaint approved', data: updated });
    }

    if (action === 'REJECT') {
      const updated = db.updateComplaint(complaintId, { status: 'Rejected' });
      return NextResponse.json({ success: true, message: 'Complaint rejected', data: updated });
    }

    if (action === 'ASSIGN_CONTRACTOR') {
      const contractorId = requestedContractorId || existing.recommended_contractor_id;
      if (!contractorId) {
        return NextResponse.json(
          { success: false, error: 'contractorId is required for assignment' },
          { status: 400 }
        );
      }

      const contractor = db.getContractorById(contractorId);
      if (!contractor) {
        return NextResponse.json({ success: false, error: 'Contractor not found' }, { status: 404 });
      }

      const workOrderId = `WO-${Math.floor(8000 + Math.random() * 1900)}`;

      const newWorkOrder: WorkOrder = {
        id: workOrderId,
        complaint_id: complaintId,
        contractor_id: contractorId,
        status: 'Assigned',
        assigned_at: new Date().toISOString(),
        notes: notes || `Assigned to ${contractor.name} by Municipal Authority.`,
      };

      db.addWorkOrder(newWorkOrder);

      const updated = db.updateComplaint(complaintId, {
        status: 'Assigned',
        assigned_contractor_id: contractorId,
        assigned_contractor_name: contractor.name,
        work_order_id: workOrderId,
      });

      return NextResponse.json({
        success: true,
        message: `Assigned to ${contractor.name}`,
        data: updated,
        workOrder: newWorkOrder,
      });
    }

    // Direct status update
    if (body.status) {
      const updated = db.updateComplaint(complaintId, { status: body.status });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Invalid action specified' }, { status: 400 });
  } catch (error) {
    console.error('Error updating complaint:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

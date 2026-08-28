import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { analyzeRoadDefect } from '@/services/ai-engine';
import { checkDuplicateComplaint } from '@/services/duplicate-engine';
import { calculatePriorityScore } from '@/services/priority-engine';
import { resolveMunicipalityAssignment, reverseGeocode } from '@/services/maps-service';
import { Complaint, DefectType, SeverityLevel, WorkOrder } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const severity = searchParams.get('severity');
    const defect = searchParams.get('defect');
    const search = searchParams.get('search')?.toLowerCase();

    let complaints = db.getComplaints();

    if (status && status !== 'ALL') {
      complaints = complaints.filter((c) => c.status === status);
    }
    if (severity && severity !== 'ALL') {
      complaints = complaints.filter((c) => c.severity === severity);
    }
    if (defect && defect !== 'ALL') {
      complaints = complaints.filter((c) => c.defect_type === defect);
    }
    if (search) {
      complaints = complaints.filter(
        (c) =>
          c.id.toLowerCase().includes(search) ||
          c.address.toLowerCase().includes(search) ||
          c.ward.toLowerCase().includes(search) ||
          c.citizen_name.toLowerCase().includes(search) ||
          c.description.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch complaints' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      imageUrl,
      filename,
      description = '',
      latitude = 16.3067,
      longitude = 80.4365,
      citizenName = 'Citizen Reporter',
      citizenPhone = '+91 98765 43210',
      defectTypeOverride,
      severityOverride,
    } = body;

    if (!imageUrl) {
      return NextResponse.json({ success: false, error: 'Image URL is required' }, { status: 400 });
    }

    // 1. AI Vision Defect Analysis
    const aiAnalysis = analyzeRoadDefect(imageUrl, description, filename);
    const finalDefectType: DefectType = defectTypeOverride || aiAnalysis.defect_type;
    const finalSeverity: SeverityLevel = severityOverride || aiAnalysis.severity;

    // 2. Reverse Geocode Location
    const geocoded = await reverseGeocode(latitude, longitude);

    // 3. Existing complaints for duplicate & priority checks
    const existingComplaints = db.getComplaints();

    // 4. Duplicate Detection
    const duplicateCheck = checkDuplicateComplaint(
      latitude,
      longitude,
      finalDefectType,
      existingComplaints,
      50,
      imageUrl
    );

    if (duplicateCheck.isDuplicate) {
      return NextResponse.json(
        {
          success: false,
          error: duplicateCheck.message || `This report duplicates ${duplicateCheck.duplicateOfId}`,
          duplicateOfId: duplicateCheck.duplicateOfId,
        },
        { status: 409 }
      );
    }

    // 5. Priority Score Calculation (0-100)
    const priorityResult = calculatePriorityScore(
      finalSeverity,
      latitude,
      longitude,
      geocoded.address,
      existingComplaints
    );

    // 6. Generate Complaint ID (e.g. #PTH-1044, #CRK-1089, #WTR-1016)
    const prefix =
      finalDefectType === 'Pothole'
        ? 'PTH'
        : finalDefectType === 'Road Crack'
        ? 'CRK'
        : finalDefectType === 'Waterlogging'
        ? 'WTR'
        : 'SRF';
    const randomNum = Math.floor(1040 + Math.random() * 8900);
    const id = `#${prefix}-${randomNum}`;
    const municipalityAssignment = resolveMunicipalityAssignment(latitude, longitude);

    const newComplaint: Complaint = {
      id,
      user_id: `USR-${Math.floor(100 + Math.random() * 900)}`,
      citizen_name: citizenName,
      citizen_phone: citizenPhone,
      image_url: imageUrl,
      description,
      latitude,
      longitude,
      address: geocoded.address,
      ward: geocoded.ward,
      municipality_hub: municipalityAssignment.name,
      assigned_councillor: municipalityAssignment.councillor,
      municipal_officer: municipalityAssignment.officer,
      recommended_contractor_id: municipalityAssignment.contractorId,
      recommended_contractor_name: municipalityAssignment.contractorName,
      defect_type: finalDefectType,
      severity: finalSeverity,
      ai_confidence: aiAnalysis.confidence,
      ai_reason: aiAnalysis.reason,
      bounding_box: aiAnalysis.bounding_box,
      priority_score: priorityResult.priority_score,
      priority_breakdown: priorityResult.priority_breakdown,
      is_duplicate: duplicateCheck.isDuplicate,
      duplicate_of_id: duplicateCheck.duplicateOfId,
      duplicate_distance_meters: duplicateCheck.distanceMeters,
      status: 'Assigned',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.addComplaint(newComplaint);
    const assignedContractor = db.getContractorById(municipalityAssignment.contractorId);
    const workOrderId = `WO-${Math.floor(8000 + Math.random() * 1900)}`;
    const workOrder: WorkOrder = {
      id: workOrderId,
      complaint_id: id,
      contractor_id: municipalityAssignment.contractorId,
      status: 'Assigned',
      assigned_at: new Date().toISOString(),
      notes: `Automatically assigned by GPS to ${municipalityAssignment.contractorName} for ${municipalityAssignment.name}.`,
    };
    if (assignedContractor) {
      db.addWorkOrder(workOrder);
      db.updateComplaint(id, {
        assigned_contractor_id: assignedContractor.id,
        assigned_contractor_name: assignedContractor.name,
        work_order_id: workOrderId,
      });
    }
    const assignedComplaint = db.getComplaintById(id) || newComplaint;

    return NextResponse.json(
      {
        success: true,
        message: 'Complaint registered successfully',
        data: assignedComplaint,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error submitting complaint:', error);
    return NextResponse.json({ success: false, error: 'Failed to process complaint' }, { status: 500 });
  }
}

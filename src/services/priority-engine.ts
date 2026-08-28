import { Complaint, PriorityBreakdown, SeverityLevel } from '@/types';
import { calculateDistanceMeters } from './duplicate-engine';

export interface PriorityEvaluationResult {
  priority_score: number;
  priority_breakdown: PriorityBreakdown;
}

/**
 * Computes a transparent, explainable 0–100 Priority Score based on:
 * 1. Defect Severity (up to 40 pts)
 * 2. Recurrence / Duplicate reports within 100 meters (up to 20 pts)
 * 3. Nearby Waterlogging correlation (up to 20 pts)
 * 4. Road Classification & Traffic Impact (up to 20 pts)
 */
export function calculatePriorityScore(
  severity: SeverityLevel,
  latitude: number,
  longitude: number,
  roadAddress: string,
  existingComplaints: Complaint[]
): PriorityEvaluationResult {
  const reasons: string[] = [];

  // 1. Severity Score (Max 40)
  let severityScore = 15;
  if (severity === 'HIGH') {
    severityScore = 40;
    reasons.push('High-severity physical defect with structural safety hazard (+40)');
  } else if (severity === 'MEDIUM') {
    severityScore = 25;
    reasons.push('Medium-severity defect requiring timely surface intervention (+25)');
  } else {
    severityScore = 12;
    reasons.push('Low-severity minor surface anomaly (+12)');
  }

  // 2. Recurrence & Nearby Complaints (within 100m) (Max 20)
  let nearbyCount = 0;
  let hasWaterloggingNearby = false;

  for (const item of existingComplaints) {
    if (item.status === 'Completed' || item.status === 'Rejected') continue;

    const dist = calculateDistanceMeters(latitude, longitude, item.latitude, item.longitude);
    if (dist <= 100) {
      nearbyCount++;
      if (item.defect_type === 'Waterlogging') {
        hasWaterloggingNearby = true;
      }
    }
  }

  let recurrenceScore = 0;
  if (nearbyCount >= 3) {
    recurrenceScore = 20;
    reasons.push(`High incident clustering: ${nearbyCount} active reports within 100m (+20)`);
  } else if (nearbyCount >= 1) {
    recurrenceScore = 12;
    reasons.push(`Cluster alert: ${nearbyCount} nearby report(s) within 100m (+12)`);
  } else {
    recurrenceScore = 5;
    reasons.push('Isolated defect report (+5)');
  }

  // 3. Waterlogging Proximity Association (Max 20)
  let waterloggingScore = 0;
  if (hasWaterloggingNearby) {
    waterloggingScore = 20;
    reasons.push('Adjacent waterlogging identified — high risk of subgrade liquefaction (+20)');
  } else {
    waterloggingScore = 5;
  }

  // 4. Road Classification & Importance (Max 20)
  let roadImportanceScore = 10;
  const addressLower = roadAddress.toLowerCase();
  if (
    addressLower.includes('highway') ||
    addressLower.includes('main road') ||
    addressLower.includes('expressway') ||
    addressLower.includes('ring road') ||
    addressLower.includes('arterial') ||
    addressLower.includes('junction') ||
    addressLower.includes('flyover')
  ) {
    roadImportanceScore = 20;
    reasons.push('High-traffic arterial corridor / junction priority (+20)');
  } else if (addressLower.includes('avenue') || addressLower.includes('cross') || addressLower.includes('sector')) {
    roadImportanceScore = 14;
    reasons.push('Secondary urban collector road (+14)');
  } else {
    roadImportanceScore = 8;
    reasons.push('Local residential street (+8)');
  }

  const rawScore = severityScore + recurrenceScore + waterloggingScore + roadImportanceScore;
  const normalizedScore = Math.min(100, Math.max(10, rawScore));

  return {
    priority_score: normalizedScore,
    priority_breakdown: {
      severityScore,
      recurrenceScore,
      waterloggingScore,
      roadImportanceScore,
      reasons,
    },
  };
}

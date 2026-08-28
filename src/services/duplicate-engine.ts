import { Complaint } from '@/types';

/**
 * Calculates Haversine distance in meters between two lat/lng coordinates
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateOfId?: string;
  distanceMeters?: number;
  existingComplaint?: Complaint;
  message?: string;
}

/**
 * Checks if a new complaint is a duplicate of any existing unresolved complaint
 * within a threshold distance (e.g. 50 meters) and matching defect type.
 */
export function checkDuplicateComplaint(
  newLat: number,
  newLng: number,
  defectType: string,
  existingComplaints: Complaint[],
  distanceThresholdMeters: number = 55,
  imageUrl?: string
): DuplicateCheckResult {
  for (const existing of existingComplaints) {
    // Only check against non-completed complaints
    if (existing.status === 'Completed' || existing.status === 'Rejected') {
      continue;
    }

    if (imageUrl && existing.image_url === imageUrl) {
      return {
        isDuplicate: true,
        duplicateOfId: existing.id,
        distanceMeters: calculateDistanceMeters(newLat, newLng, existing.latitude, existing.longitude),
        existingComplaint: existing,
        message: `This photograph was already used for report ${existing.id}. Upload a different road image.`,
      };
    }

    const distance = calculateDistanceMeters(newLat, newLng, existing.latitude, existing.longitude);

    if (distance <= distanceThresholdMeters && existing.defect_type === defectType) {
      return {
        isDuplicate: true,
        duplicateOfId: existing.id,
        distanceMeters: distance,
        existingComplaint: existing,
        message: `Probable duplicate of ${existing.id} located ${distance}m away on the same road segment.`,
      };
    }
  }

  return {
    isDuplicate: false,
  };
}

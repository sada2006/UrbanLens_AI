import { NextRequest, NextResponse } from 'next/server';
import { resolveMunicipalityAssignment, reverseGeocode } from '@/services/maps-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { latitude, longitude } = body;

    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { success: false, error: 'Latitude and Longitude are required' },
        { status: 400 }
      );
    }

    const result = await reverseGeocode(Number(latitude), Number(longitude));
    const assignment = resolveMunicipalityAssignment(Number(latitude), Number(longitude));
    return NextResponse.json({ success: true, data: { ...result, assignment } });
  } catch (error) {
    console.error('Error geocoding:', error);
    return NextResponse.json({ success: false, error: 'Geocoding failed' }, { status: 500 });
  }
}

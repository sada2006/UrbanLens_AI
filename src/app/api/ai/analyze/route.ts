import { NextRequest, NextResponse } from 'next/server';
import { analyzeRoadDefect } from '@/services/ai-engine';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageUrl, description, filename } = body;

    if (!imageUrl) {
      return NextResponse.json({ success: false, error: 'Image URL is required' }, { status: 400 });
    }

    const analysis = analyzeRoadDefect(imageUrl, description, filename);
    return NextResponse.json({ success: true, data: analysis });
  } catch (error) {
    console.error('Error analyzing image:', error);
    return NextResponse.json({ success: false, error: 'AI analysis failed' }, { status: 500 });
  }
}

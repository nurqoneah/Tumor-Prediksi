import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';
import { db } from '@/lib/db';
import { initializeScenarios } from '@/lib/scenarios';


export async function GET() {
  try {
    // Re-sync scenarios (also seeded at server start, see src/instrumentation.ts)
    await initializeScenarios();

    const scenarios = await db.scenario.findMany({
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({
      success: true,
      scenarios: scenarios.map(s => ({
        id: s.id,
        name: s.name,
        displayName: s.displayName,
        description: s.description,
        offsetX: s.offsetX,
        offsetY: s.offsetY,
        offsetZ: s.offsetZ,
        hasTumor: s.hasTumor,
        dataHash: s.dataHash
      }))
    });
  } catch (error) {
    console.error('Error fetching scenarios:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch scenarios' },
      { status: 500 }
    );
  }
}

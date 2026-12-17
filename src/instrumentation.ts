// Runs once when the Next.js server starts (dev and production standalone).
// Seeds the scenario table so predictions can be matched right after a deploy,
// without waiting for the first visit to /api/scenarios.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  try {
    const { ensureScenariosSeeded } = await import('@/lib/scenarios');
    await ensureScenariosSeeded();
    console.log('Scenario table seeded at server start');
  } catch (error) {
    // Do not block startup; the API routes seed again on demand
    console.error('Failed to seed scenarios at server start:', error);
  }
}

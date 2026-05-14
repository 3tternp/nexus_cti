// API Route: /api/ioc-worker
//
// GET  /api/ioc-worker          → returns current worker state and last results
// POST /api/ioc-worker          → triggers a new ingestion run
//   body (optional): { feedIds: string[] }  — run specific feeds only

import { NextRequest, NextResponse } from 'next/server';
import { runIngestionWorker, getWorkerState } from '@/lib/ioc-worker/worker';
import { deduplicationStore } from '@/lib/ioc-worker/deduplicator';
import { getEnabledFeedSources } from '@/lib/ioc-worker/feedSources';

export async function GET(): Promise<NextResponse> {
  const state = getWorkerState();
  const enabledFeeds = getEnabledFeedSources().map((f) => ({
    id: f.id,
    name: f.name,
    enabled: f.enabled,
    tlp: f.tlp,
    sourceWeight: f.sourceWeight,
    cronSchedule: f.cronSchedule,
  }));

  return NextResponse.json({
    status: 'ok',
    worker: {
      isRunning: state.isRunning,
      lastRunAt: state.lastRunAt,
      totalIOCsStored: deduplicationStore.size(),
    },
    lastResults: state.lastResults,
    enabledFeeds,
  });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Parse optional body
  let feedIds: string[] | undefined;
  try {
    const body = await req.json().catch(() => ({}));
    if (Array.isArray(body?.feedIds)) {
      feedIds = body.feedIds as string[];
    }
  } catch {
    // No body or invalid JSON — run all feeds
  }

  const state = getWorkerState();
  if (state.isRunning) {
    return NextResponse.json(
      { error: 'Worker is already running. Please wait for the current run to complete.' },
      { status: 409 },
    );
  }

  // Run worker asynchronously — don't await so the API responds immediately
  // The client can poll GET /api/ioc-worker to check progress
  runIngestionWorker(feedIds).catch((err) => {
    console.error('[API /api/ioc-worker] Worker error:', err);
  });

  return NextResponse.json({
    status: 'started',
    message: feedIds
      ? `IOC ingestion started for feeds: ${feedIds.join(', ')}`
      : 'IOC ingestion started for all enabled feeds',
    feedIds: feedIds ?? 'all',
    pollUrl: '/api/ioc-worker',
  });
}

// IOC Worker — Main Ingestion Orchestrator
//
// Orchestrates: fetch → parse → normalize → deduplicate → score → store
//
// Usage:
//   import { runIngestionWorker } from '@/lib/ioc-worker/worker';
//   const results = await runIngestionWorker();          // all enabled feeds
//   const result  = await runIngestionWorker(['otx']);   // specific feeds

import { FeedSource, RawIOC, NormalizedIOC, IngestResult } from './types';
import { getEnabledFeedSources, getFeedSourceById } from './feedSources';
import { normalizeToSTIX21 } from './normalizer';
import { computeFingerprint, deduplicationStore } from './deduplicator';
import { applyScoreToIOC } from './confidenceScorer';
import {
  parseThreatFox,
  parseURLhaus,
  parseMalwareBazaar,
  parseFeodoTracker,
  parseCISAKEV,
  parseEmergingThreats,
  parsePhishTank,
  parseAbuseIPDB,
} from './feedParsers';

// ---------------------------------------------------------------------------
// Worker state (module-level singleton)
// ---------------------------------------------------------------------------

export interface WorkerState {
  isRunning: boolean;
  lastRunAt: string | null;
  lastResults: IngestResult[];
  totalIOCsStored: number;
}

const workerState: WorkerState = {
  isRunning: false,
  lastRunAt: null,
  lastResults: [],
  totalIOCsStored: 0,
};

export function getWorkerState(): WorkerState {
  return { ...workerState, totalIOCsStored: deduplicationStore.size() };
}

// ---------------------------------------------------------------------------
// Feed fetcher
// ---------------------------------------------------------------------------

async function fetchFeed(source: FeedSource): Promise<unknown> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'NEXUS-CTI/1.0 IOC-Worker',
    ...(source.headers ?? {}),
  };

  // Inject API key from environment if configured
  if (source.apiKeyEnvVar) {
    const apiKey = process.env[source.apiKeyEnvVar] ?? '';
    if (apiKey) {
      // Merge key into headers based on feed
      if (source.id === 'otx') headers['X-OTX-API-KEY'] = apiKey;
      else if (source.id === 'abuseipdb') headers['Key'] = apiKey;
      else if (source.id === 'virustotal') headers['x-apikey'] = apiKey;
      else headers['Authorization'] = `Bearer ${apiKey}`;
    }
  }

  // Some feeds require POST with a body
  const postBodyFeeds: Record<string, unknown> = {
    threatfox: { query: 'get_iocs', days: 1 },
    malwarebazaar: { query: 'get_recent', selector: 'time' },
  };

  const isPost = source.id in postBodyFeeds;

  const response = await fetch(source.url, {
    method: isPost ? 'POST' : 'GET',
    headers,
    body: isPost ? JSON.stringify(postBodyFeeds[source.id]) : undefined,
    signal: AbortSignal.timeout(30_000), // 30s timeout
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} from ${source.url}`);
  }

  // Emerging Threats returns plain text
  if (source.format === 'txt') {
    return await response.text();
  }

  return await response.json();
}

// ---------------------------------------------------------------------------
// Feed-specific dispatcher
// ---------------------------------------------------------------------------

function parseResponse(source: FeedSource, rawData: unknown): RawIOC[] {
  try {
    switch (source.id) {
      case 'threatfox':
        return parseThreatFox(rawData as Record<string, unknown>, source.id, source.tlp);
      case 'urlhaus':
        return parseURLhaus(rawData as Record<string, unknown>, source.id, source.tlp);
      case 'malwarebazaar':
        return parseMalwareBazaar(rawData as Record<string, unknown>, source.id, source.tlp);
      case 'feodo':
        return parseFeodoTracker(rawData as Record<string, unknown>[], source.id, source.tlp);
      case 'cisa_kev':
        return parseCISAKEV(rawData as Record<string, unknown>, source.id, source.tlp);
      case 'emerging_threats':
        return parseEmergingThreats(rawData as string, source.id, source.tlp);
      case 'phishtank':
        return parsePhishTank(rawData as Record<string, unknown>[], source.id, source.tlp);
      case 'abuseipdb':
        return parseAbuseIPDB(rawData as Record<string, unknown>, source.id, source.tlp);
      default:
        // Generic fallback: try to extract an array of objects
        if (Array.isArray(rawData)) {
          return (rawData as Record<string, unknown>[]).map((item) => ({
            value: String(item.value ?? item.ioc ?? item.indicator ?? '').trim(),
            type: 'Domain' as const,
            feedSourceId: source.id,
            feedSourceName: source.name,
            tlp: source.tlp,
            firstSeen: new Date().toISOString(),
            lastSeen: new Date().toISOString(),
          })).filter((r) => r.value);
        }
        return [];
    }
  } catch (err) {
    console.error(`[IOC Worker] Parser error for ${source.id}:`, err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Single-feed ingestion pipeline
// ---------------------------------------------------------------------------

async function ingestFeed(source: FeedSource): Promise<IngestResult> {
  const startedAt = new Date().toISOString();
  const errors: string[] = [];
  let rawIOCs: RawIOC[] = [];
  let newIOCCount = 0;
  let duplicatesSkipped = 0;

  try {
    // 1. Fetch
    const rawData = await fetchFeed(source);

    // 2. Parse
    rawIOCs = parseResponse(source, rawData);

    // 3. Normalize to STIX 2.1
    const stixIndicators = rawIOCs.map((raw) => normalizeToSTIX21(raw));

    // 4. Attach fingerprints and build NormalizedIOC objects
    const normalizedIOCs: NormalizedIOC[] = stixIndicators.map((indicator, idx) => {
      const raw = rawIOCs[idx];
      const fingerprint = computeFingerprint(raw.type, raw.value);
      return {
        ...indicator,
        md5Fingerprint: fingerprint,
        scoreBreakdown: { sourceWeight: 0, recencyScore: 0, corroborationScore: 0, final: 0 },
        ingestedAt: new Date().toISOString(),
        seenCount: 1,
        feedSources: [source.id],
      } as NormalizedIOC;
    });

    // 5. Deduplicate
    const { newIOCs, duplicatesSkipped: dupes } = deduplicationStore.processBatch(normalizedIOCs);
    duplicatesSkipped = dupes;

    // 6. Score new IOCs
    const seenCountMap = new Map<string, number>();
    for (const ioc of newIOCs) {
      const entry = deduplicationStore.get(ioc.md5Fingerprint);
      if (entry) seenCountMap.set(ioc.md5Fingerprint, entry.seenCount);
    }

    const scoredIOCs = newIOCs.map((ioc) => {
      const seenCount = seenCountMap.get(ioc.md5Fingerprint) ?? 1;
      return applyScoreToIOC(ioc, source, seenCount);
    });

    newIOCCount = scoredIOCs.length;

    console.log(
      `[IOC Worker] ${source.name}: fetched=${rawIOCs.length} new=${newIOCCount} dupes=${duplicatesSkipped}`,
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    errors.push(msg);
    console.error(`[IOC Worker] Error ingesting ${source.name}:`, msg);
  }

  return {
    feedSourceId: source.id,
    feedSourceName: source.name,
    startedAt,
    completedAt: new Date().toISOString(),
    totalFetched: rawIOCs.length,
    newIOCs: newIOCCount,
    duplicatesSkipped,
    errors,
    status: errors.length === 0 ? 'success' : rawIOCs.length > 0 ? 'partial' : 'failed',
  };
}

// ---------------------------------------------------------------------------
// Main worker entry point
// ---------------------------------------------------------------------------

/**
 * Run the IOC ingestion worker.
 *
 * @param feedIds - Optional list of feed IDs to run. If omitted, all enabled feeds run.
 * @returns       - Array of IngestResult, one per feed processed.
 */
export async function runIngestionWorker(feedIds?: string[]): Promise<IngestResult[]> {
  if (workerState.isRunning) {
    throw new Error('IOC Worker is already running. Please wait for the current run to complete.');
  }

  workerState.isRunning = true;

  let sources: FeedSource[];
  if (feedIds && feedIds.length > 0) {
    sources = feedIds
      .map((id) => getFeedSourceById(id))
      .filter((s): s is FeedSource => s !== undefined && s.enabled);
  } else {
    sources = getEnabledFeedSources();
  }

  console.log(`[IOC Worker] Starting ingestion for ${sources.length} feed(s)...`);

  const results: IngestResult[] = [];

  // Process feeds sequentially to avoid rate-limiting issues
  for (const source of sources) {
    const result = await ingestFeed(source);
    results.push(result);
  }

  workerState.isRunning = false;
  workerState.lastRunAt = new Date().toISOString();
  workerState.lastResults = results;

  const totalNew = results.reduce((sum, r) => sum + r.newIOCs, 0);
  const totalDupes = results.reduce((sum, r) => sum + r.duplicatesSkipped, 0);
  console.log(
    `[IOC Worker] Completed. Total new IOCs: ${totalNew}, Duplicates skipped: ${totalDupes}, Store size: ${deduplicationStore.size()}`,
  );

  return results;
}

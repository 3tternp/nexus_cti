// IOC Worker — Confidence Scoring Engine
//
// Formula: confidence = clamp(source_weight × recency_score × corroboration_score × 100, 0, 100)
//
// Components:
//   source_weight      — feed-level weight (0–1), configured per feed source
//   recency_score      — exponential decay based on age of the IOC (0–1)
//   corroboration_score — bonus for IOCs seen across multiple sources (0–1 → up to 1.5 capped)

import { NormalizedIOC, FeedSource } from './types';

// ---------------------------------------------------------------------------
// Recency scoring
// ---------------------------------------------------------------------------

/**
 * Compute a recency score (0–1) using exponential decay.
 * score = e^(-λ × age_days)
 * where λ = ln(2) / half_life_days  (so score = 0.5 at half-life)
 *
 * Half-life defaults per IOC type (days):
 *   IPv4/IPv6: 7, Domain: 30, URL: 14, Hash: 90, Email: 30,
 *   CVE: 3650 (10 years — effectively never), others: 30
 */
const HALF_LIFE_DAYS: Record<string, number> = {
  IPv4: 7,
  IPv6: 7,
  Domain: 30,
  URL: 14,
  MD5: 90,
  SHA1: 90,
  SHA256: 90,
  SSDEEP: 90,
  Email: 30,
  ASN: 14,
  CVE: 3650,
  YARA: 180,
  Sigma: 180,
  JA3: 30,
  JARM: 30,
};

export function computeRecencyScore(iocType: string, lastSeenISO: string): number {
  const halfLife = HALF_LIFE_DAYS[iocType] ?? 30;
  const lambda = Math.LN2 / halfLife;

  const lastSeen = new Date(lastSeenISO).getTime();
  const now = Date.now();
  const ageDays = Math.max(0, (now - lastSeen) / (1000 * 60 * 60 * 24));

  return Math.exp(-lambda * ageDays);
}

// ---------------------------------------------------------------------------
// Corroboration scoring
// ---------------------------------------------------------------------------

/**
 * Compute a corroboration multiplier based on how many distinct feed sources
 * have reported this IOC.
 *
 * 1 source  → 1.0  (baseline)
 * 2 sources → 1.15
 * 3 sources → 1.25
 * 4+ sources → 1.35 (capped)
 */
export function computeCorroborationScore(seenCount: number): number {
  if (seenCount <= 1) return 1.0;
  if (seenCount === 2) return 1.15;
  if (seenCount === 3) return 1.25;
  return 1.35;
}

// ---------------------------------------------------------------------------
// Main scoring function
// ---------------------------------------------------------------------------

export interface ScoreBreakdown {
  sourceWeight: number;
  recencyScore: number;
  corroborationScore: number;
  final: number;
}

/**
 * Calculate the composite confidence score for a NormalizedIOC.
 *
 * @param ioc           - The normalized IOC (must have x-nexus-ioc-type and modified set)
 * @param feedSource    - The FeedSource that produced this IOC
 * @param seenCount     - How many distinct sources have reported this IOC
 * @returns             - ScoreBreakdown with final score clamped to [0, 100]
 */
export function calculateConfidenceScore(
  ioc: NormalizedIOC,
  feedSource: FeedSource,
  seenCount: number = 1,
): ScoreBreakdown {
  const iocType = ioc['x-nexus-ioc-type'] ?? 'Domain';
  const lastSeen = ioc.modified ?? ioc.created ?? new Date().toISOString();

  const sourceWeight = feedSource.sourceWeight; // 0–1
  const recencyScore = computeRecencyScore(iocType, lastSeen); // 0–1
  const corroborationScore = computeCorroborationScore(seenCount); // 1.0–1.35

  // Raw score before clamping
  const raw = sourceWeight * recencyScore * corroborationScore * 100;
  const final = Math.round(Math.min(100, Math.max(0, raw)));

  return { sourceWeight, recencyScore, corroborationScore, final };
}

/**
 * Apply the calculated score back onto the IOC object (mutates in place).
 */
export function applyScoreToIOC(
  ioc: NormalizedIOC,
  feedSource: FeedSource,
  seenCount: number = 1,
): NormalizedIOC {
  const breakdown = calculateConfidenceScore(ioc, feedSource, seenCount);
  ioc.confidence = breakdown.final;
  ioc.scoreBreakdown = breakdown;
  ioc['x-nexus-source-weight'] = feedSource.sourceWeight;
  return ioc;
}

/**
 * Batch-score an array of NormalizedIOCs.
 */
export function batchScore(
  iocs: NormalizedIOC[],
  feedSource: FeedSource,
  seenCountMap: Map<string, number> = new Map(),
): NormalizedIOC[] {
  return iocs.map((ioc) => {
    const seenCount = seenCountMap.get(ioc.md5Fingerprint) ?? 1;
    return applyScoreToIOC(ioc, feedSource, seenCount);
  });
}

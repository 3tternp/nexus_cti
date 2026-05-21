// IOC Worker — Confidence Scoring Engine

const HALF_LIFE_DAYS = {
  IPv4: 7, IPv6: 7, Domain: 30, URL: 14, MD5: 90, SHA1: 90, SHA256: 90,
  SSDEEP: 90, Email: 30, ASN: 14, CVE: 3650, YARA: 180, Sigma: 180, JA3: 30, JARM: 30,
};

export function computeRecencyScore(iocType, lastSeenISO) {
  const halfLife = HALF_LIFE_DAYS[iocType] ?? 30;
  const lambda = Math.LN2 / halfLife;

  const lastSeen = new Date(lastSeenISO).getTime();
  const now = Date.now();
  const ageDays = Math.max(0, (now - lastSeen) / (1000 * 60 * 60 * 24));

  return Math.exp(-lambda * ageDays);
}

export function computeCorroborationScore(seenCount) {
  if (seenCount <= 1) return 1.0;
  if (seenCount === 2) return 1.15;
  if (seenCount === 3) return 1.25;
  return 1.35;
}

export function calculateConfidenceScore(ioc, feedSource, seenCount = 1) {
  const iocType = ioc['x-nexus-ioc-type'] ?? 'Domain';
  const lastSeen = ioc.modified ?? ioc.created ?? new Date().toISOString();

  const sourceWeight = feedSource.sourceWeight;
  const recencyScore = computeRecencyScore(iocType, lastSeen);
  const corroborationScore = computeCorroborationScore(seenCount);

  const raw = sourceWeight * recencyScore * corroborationScore * 100;
  const final = Math.round(Math.min(100, Math.max(0, raw)));

  return { sourceWeight, recencyScore, corroborationScore, final };
}

export function applyScoreToIOC(ioc, feedSource, seenCount = 1) {
  const breakdown = calculateConfidenceScore(ioc, feedSource, seenCount);
  ioc.confidence = breakdown.final;
  ioc.scoreBreakdown = breakdown;
  ioc['x-nexus-source-weight'] = feedSource.sourceWeight;
  return ioc;
}

export function batchScore(iocs, feedSource, seenCountMap = new Map()) {
  return iocs.map((ioc) => {
    const seenCount = seenCountMap.get(ioc.md5Fingerprint) ?? 1;
    return applyScoreToIOC(ioc, feedSource, seenCount);
  });
}

// IOC Worker — STIX 2.1 Normalization Pipeline

import { RawIOC, STIX21Indicator, IOCType, TLPLevel } from './types';

// ---------------------------------------------------------------------------
// TLP Marking Definition IDs (STIX 2.1 standard)
// ---------------------------------------------------------------------------
const TLP_MARKING_DEFS: Record<TLPLevel, string> = {
  WHITE: 'marking-definition--613f2e26-407d-48c7-9eca-b8e91df99dc9',
  GREEN: 'marking-definition--34098fce-860f-48ae-8e50-ebd3cc5e41da',
  AMBER: 'marking-definition--f88d31f6-486f-44da-b317-01333bde0b82',
  RED: 'marking-definition--5e57c739-391a-4eb3-b6be-7d15ca92d5ed',
};

// ---------------------------------------------------------------------------
// IOC type → STIX indicator_types mapping
// ---------------------------------------------------------------------------
const INDICATOR_TYPE_MAP: Record<IOCType, string[]> = {
  IPv4: ['malicious-activity', 'compromised'],
  IPv6: ['malicious-activity', 'compromised'],
  Domain: ['malicious-activity', 'compromised'],
  URL: ['malicious-activity', 'phishing'],
  MD5: ['malicious-activity'],
  SHA1: ['malicious-activity'],
  SHA256: ['malicious-activity'],
  SSDEEP: ['malicious-activity'],
  Email: ['malicious-activity', 'phishing'],
  ASN: ['malicious-activity', 'compromised'],
  CVE: ['compromised', 'vulnerability'],
  YARA: ['malicious-activity'],
  Sigma: ['malicious-activity'],
  JA3: ['malicious-activity'],
  JARM: ['malicious-activity'],
};

// ---------------------------------------------------------------------------
// STIX pattern builders per IOC type
// ---------------------------------------------------------------------------
function buildSTIXPattern(type: IOCType, value: string): string {
  const v = value.replace(/'/g, "\\'");
  switch (type) {
    case 'IPv4':
      return `[ipv4-addr:value = '${v}']`;
    case 'IPv6':
      return `[ipv6-addr:value = '${v}']`;
    case 'Domain':
      return `[domain-name:value = '${v}']`;
    case 'URL':
      return `[url:value = '${v}']`;
    case 'MD5':
      return `[file:hashes.MD5 = '${v}']`;
    case 'SHA1':
      return `[file:hashes.'SHA-1' = '${v}']`;
    case 'SHA256':
      return `[file:hashes.'SHA-256' = '${v}']`;
    case 'SSDEEP':
      return `[file:hashes.SSDEEP = '${v}']`;
    case 'Email':
      return `[email-addr:value = '${v}']`;
    case 'ASN':
      return `[autonomous-system:number = '${v}']`;
    case 'CVE':
      return `[vulnerability:name = '${v}']`;
    case 'YARA':
      return `[file:content_ref.hashes.'SHA-256' MATCHES '${v}']`;
    case 'Sigma':
      return `[process:command_line MATCHES '${v}']`;
    case 'JA3':
      return `[network-traffic:extensions.'tls-ext'.ja3_hash = '${v}']`;
    case 'JARM':
      return `[network-traffic:extensions.'tls-ext'.jarm_hash = '${v}']`;
    default:
      return `[artifact:payload_bin = '${v}']`;
  }
}

// ---------------------------------------------------------------------------
// UUID v4 generator (no external dependency)
// ---------------------------------------------------------------------------
function generateUUID(): string {
  const hex = '0123456789abcdef';
  let uuid = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) {
      uuid += '-';
    } else if (i === 14) {
      uuid += '4';
    } else if (i === 19) {
      uuid += hex[(Math.floor(Math.random() * 4) + 8)];
    } else {
      uuid += hex[Math.floor(Math.random() * 16)];
    }
  }
  return uuid;
}

// ---------------------------------------------------------------------------
// Main normalization function
// ---------------------------------------------------------------------------
/**
 * Converts a RawIOC into a STIX 2.1 Indicator object.
 * All custom NEXUS-CTI fields are stored in the `extensions` map
 * under the key "extension-definition--nexus-cti".
 */
export function normalizeToSTIX21(raw: RawIOC): STIX21Indicator {
  const now = new Date().toISOString();
  const created = raw.firstSeen ?? now;
  const modified = raw.lastSeen ?? now;

  // Valid-until: type-specific defaults
  const validUntil = computeValidUntil(raw.type, created);

  const indicator: STIX21Indicator = {
    type: 'indicator',
    spec_version: '2.1',
    id: `indicator--${generateUUID()}`,
    created,
    modified,
    name: `${raw.type}: ${raw.value}`,
    description: raw.description,
    indicator_types: INDICATOR_TYPE_MAP[raw.type] ?? ['malicious-activity'],
    pattern: buildSTIXPattern(raw.type, raw.value),
    pattern_type: 'stix',
    pattern_version: '2.1',
    valid_from: created,
    valid_until: validUntil,
    confidence: raw.confidence ?? 50,
    labels: raw.tags ?? [],
    object_marking_refs: [TLP_MARKING_DEFS[raw.tlp]],
    external_references: raw.actor
      ? [{ source_name: raw.feedSourceName, url: undefined, external_id: raw.actor }]
      : [{ source_name: raw.feedSourceName }],
    extensions: {
      'extension-definition--nexus-cti': {
        extension_type: 'property-extension',
      },
    },
    'x-nexus-ioc-type': raw.type,
    'x-nexus-feed-source': raw.feedSourceId,
    'x-nexus-decay-state': 'ACTIVE',
    'x-nexus-source-weight': 0.5, // will be overwritten by scorer
  };

  return indicator;
}

/**
 * Compute a valid_until date based on IOC type half-life defaults.
 * CVE never expires (returns undefined).
 */
function computeValidUntil(type: IOCType, fromDate: string): string | undefined {
  const HALF_LIFE_DAYS: Partial<Record<IOCType, number>> = {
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
    YARA: 180,
    Sigma: 180,
    JA3: 30,
    JARM: 30,
    // CVE: never expires — omitted intentionally
  };

  const days = HALF_LIFE_DAYS[type];
  if (!days) return undefined; // CVE and unknown types never expire

  const base = new Date(fromDate);
  base.setDate(base.getDate() + days);
  return base.toISOString();
}

/**
 * Batch-normalize an array of RawIOCs.
 */
export function batchNormalize(rawIOCs: RawIOC[]): STIX21Indicator[] {
  return rawIOCs.map(normalizeToSTIX21);
}

// IOC Worker — Core Types

export type IOCType =
  | 'IPv4'
  | 'IPv6'
  | 'Domain'
  | 'URL'
  | 'MD5'
  | 'SHA1'
  | 'SHA256'
  | 'SSDEEP'
  | 'Email'
  | 'ASN'
  | 'CVE'
  | 'YARA'
  | 'Sigma'
  | 'JA3'
  | 'JARM';

export type TLPLevel = 'WHITE' | 'GREEN' | 'AMBER' | 'RED';
export type DecayState = 'ACTIVE' | 'AGING' | 'EXPIRED' | 'ARCHIVED';

export type FeedFormat = 'json' | 'csv' | 'txt' | 'xml' | 'stix2';

/** A configured feed source */
export interface FeedSource {
  id: string;
  name: string;
  url: string;
  format: FeedFormat;
  /** Weight used in confidence scoring (0–1) */
  sourceWeight: number;
  tlp: TLPLevel;
  // Cron expression, e.g. "0 every-6-hours".
  cronSchedule: string;
  enabled: boolean;
  apiKeyEnvVar?: string; // env var name holding the API key
  headers?: Record<string, string>;
}

/** Raw IOC as parsed from a feed before normalization */
export interface RawIOC {
  value: string;
  type: IOCType;
  feedSourceId: string;
  feedSourceName: string;
  tlp: TLPLevel;
  firstSeen?: string;
  lastSeen?: string;
  tags?: string[];
  description?: string;
  actor?: string;
  malwareFamily?: string;
  confidence?: number; // feed-provided confidence (0–100), optional
}

/** STIX 2.1 Indicator object (simplified) */
export interface STIX21Indicator {
  type: 'indicator';
  spec_version: '2.1';
  id: string; // "indicator--<uuid>"
  created: string; // ISO 8601
  modified: string;
  name: string;
  description?: string;
  indicator_types: string[];
  pattern: string; // STIX pattern, e.g. "[ipv4-addr:value = '1.2.3.4']"
  pattern_type: 'stix';
  pattern_version: '2.1';
  valid_from: string;
  valid_until?: string;
  confidence: number; // 0–100
  labels?: string[];
  object_marking_refs?: string[]; // TLP marking definition IDs
  external_references?: STIXExternalReference[];
  extensions?: Record<string, unknown>;
  // NEXUS-CTI custom fields (stored in extensions)
  'x-nexus-ioc-type'?: IOCType;
  'x-nexus-feed-source'?: string;
  'x-nexus-md5-fingerprint'?: string;
  'x-nexus-decay-state'?: DecayState;
  'x-nexus-source-weight'?: number;
}

export interface STIXExternalReference {
  source_name: string;
  url?: string;
  external_id?: string;
}

/** Fully normalized and scored IOC ready for storage */
export interface NormalizedIOC extends STIX21Indicator {
  // Deduplication
  md5Fingerprint: string; // MD5(type + ":" + value.toLowerCase())
  // Scoring breakdown
  scoreBreakdown: {
    sourceWeight: number;
    recencyScore: number;
    corroborationScore: number;
    final: number;
  };
  // Ingest metadata
  ingestedAt: string;
  seenCount: number;
  feedSources: string[];
}

/** Result returned by the ingestion worker */
export interface IngestResult {
  feedSourceId: string;
  feedSourceName: string;
  startedAt: string;
  completedAt: string;
  totalFetched: number;
  newIOCs: number;
  duplicatesSkipped: number;
  errors: string[];
  status: 'success' | 'partial' | 'failed';
}

/** In-memory store entry for deduplication */
export interface DeduplicationEntry {
  md5Fingerprint: string;
  normalizedIOC: NormalizedIOC;
  seenCount: number;
  feedSources: string[];
  lastUpdated: string;
}

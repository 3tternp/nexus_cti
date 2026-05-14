// IOC Worker — Feed-Specific Parsers
//
// Each parser receives the raw response body (already JSON-parsed or as string)
// and returns an array of RawIOC objects ready for normalization.

import { RawIOC, IOCType, TLPLevel } from './types';

// ---------------------------------------------------------------------------
// Type detection helpers
// ---------------------------------------------------------------------------

function detectIOCType(value: string): IOCType {
  // IPv4
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) return 'IPv4';
  // IPv6
  if (/^[0-9a-fA-F:]+:[0-9a-fA-F:]+$/.test(value) && value.includes(':')) return 'IPv6';
  // URL
  if (/^https?:\/\//i.test(value)) return 'URL';
  // Email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Email';
  // MD5
  if (/^[a-fA-F0-9]{32}$/.test(value)) return 'MD5';
  // SHA1
  if (/^[a-fA-F0-9]{40}$/.test(value)) return 'SHA1';
  // SHA256
  if (/^[a-fA-F0-9]{64}$/.test(value)) return 'SHA256';
  // CVE
  if (/^CVE-\d{4}-\d+$/i.test(value)) return 'CVE';
  // ASN
  if (/^AS\d+$/i.test(value)) return 'ASN';
  // Domain (fallback)
  if (/^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+$/.test(value)) return 'Domain';
  // Default
  return 'Domain';
}

// ---------------------------------------------------------------------------
// ThreatFox parser
// API: POST https://threatfox-api.abuse.ch/api/v1/ { query: "get_iocs", days: 1 }
// ---------------------------------------------------------------------------
export function parseThreatFox(data: Record<string, unknown>, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const items = (data?.data as Record<string, unknown>[]) ?? [];

  for (const item of items) {
    const value = String(item.ioc ?? '').trim();
    if (!value) continue;

    const typeRaw = String(item.ioc_type ?? '').toLowerCase();
    let iocType: IOCType = 'Domain';
    if (typeRaw.includes('ip')) iocType = 'IPv4';
    else if (typeRaw.includes('domain')) iocType = 'Domain';
    else if (typeRaw.includes('url')) iocType = 'URL';
    else if (typeRaw.includes('md5')) iocType = 'MD5';
    else if (typeRaw.includes('sha256')) iocType = 'SHA256';
    else iocType = detectIOCType(value);

    iocs.push({
      value,
      type: iocType,
      feedSourceId,
      feedSourceName: 'ThreatFox',
      tlp,
      firstSeen: String(item.first_seen ?? new Date().toISOString()),
      lastSeen: String(item.last_seen ?? new Date().toISOString()),
      tags: item.tags ? (item.tags as string[]) : [],
      description: String(item.malware_printable ?? item.threat_type_desc ?? ''),
      malwareFamily: String(item.malware_printable ?? ''),
      confidence: Number(item.confidence_level ?? 50),
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// URLhaus parser
// API: GET https://urlhaus-api.abuse.ch/v1/urls/recent/
// ---------------------------------------------------------------------------
export function parseURLhaus(data: Record<string, unknown>, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const urls = (data?.urls as Record<string, unknown>[]) ?? [];

  for (const item of urls) {
    const value = String(item.url ?? '').trim();
    if (!value) continue;

    iocs.push({
      value,
      type: 'URL',
      feedSourceId,
      feedSourceName: 'URLhaus',
      tlp,
      firstSeen: String(item.date_added ?? new Date().toISOString()),
      lastSeen: String(item.date_added ?? new Date().toISOString()),
      tags: item.tags ? String(item.tags).split(',').map((t) => t.trim()) : [],
      description: String(item.threat ?? ''),
      malwareFamily: String(item.threat ?? ''),
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// MalwareBazaar parser
// API: POST https://mb-api.abuse.ch/api/v1/ { query: "get_recent", selector: "time" }
// ---------------------------------------------------------------------------
export function parseMalwareBazaar(data: Record<string, unknown>, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const items = (data?.data as Record<string, unknown>[]) ?? [];

  for (const item of items) {
    // Emit SHA256 as primary IOC
    const sha256 = String(item.sha256_hash ?? '').trim();
    if (sha256) {
      iocs.push({
        value: sha256,
        type: 'SHA256',
        feedSourceId,
        feedSourceName: 'MalwareBazaar',
        tlp,
        firstSeen: String(item.first_seen ?? new Date().toISOString()),
        lastSeen: String(item.last_seen ?? item.first_seen ?? new Date().toISOString()),
        tags: item.tags ? (item.tags as string[]) : [],
        description: String(item.signature ?? item.file_type ?? ''),
        malwareFamily: String(item.signature ?? ''),
      });
    }

    // Also emit MD5 if present
    const md5hash = String(item.md5_hash ?? '').trim();
    if (md5hash) {
      iocs.push({
        value: md5hash,
        type: 'MD5',
        feedSourceId,
        feedSourceName: 'MalwareBazaar',
        tlp,
        firstSeen: String(item.first_seen ?? new Date().toISOString()),
        lastSeen: String(item.last_seen ?? item.first_seen ?? new Date().toISOString()),
        tags: item.tags ? (item.tags as string[]) : [],
        description: String(item.signature ?? item.file_type ?? ''),
        malwareFamily: String(item.signature ?? ''),
      });
    }
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// Feodo Tracker parser
// API: GET https://feodotracker.abuse.ch/downloads/ipblocklist.json
// ---------------------------------------------------------------------------
export function parseFeodoTracker(data: Record<string, unknown>[], feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];

  for (const item of data) {
    const value = String(item.ip_address ?? '').trim();
    if (!value) continue;

    iocs.push({
      value,
      type: 'IPv4',
      feedSourceId,
      feedSourceName: 'Feodo Tracker',
      tlp,
      firstSeen: String(item.first_seen ?? new Date().toISOString()),
      lastSeen: String(item.last_online ?? item.first_seen ?? new Date().toISOString()),
      tags: ['botnet', 'c2', String(item.malware ?? '').toLowerCase()].filter(Boolean),
      description: `${item.malware ?? 'Unknown'} C2 server. Port: ${item.port ?? 'unknown'}`,
      malwareFamily: String(item.malware ?? ''),
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// CISA KEV parser
// API: GET https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json
// ---------------------------------------------------------------------------
export function parseCISAKEV(data: Record<string, unknown>, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const vulns = (data?.vulnerabilities as Record<string, unknown>[]) ?? [];

  for (const item of vulns) {
    const cveId = String(item.cveID ?? '').trim();
    if (!cveId) continue;

    iocs.push({
      value: cveId,
      type: 'CVE',
      feedSourceId,
      feedSourceName: 'CISA KEV',
      tlp,
      firstSeen: String(item.dateAdded ?? new Date().toISOString()),
      lastSeen: new Date().toISOString(),
      tags: ['cisa-kev', 'actively-exploited', String(item.product ?? '').toLowerCase()].filter(Boolean),
      description: `${item.vulnerabilityName ?? cveId}. ${item.shortDescription ?? ''}. Required action: ${item.requiredAction ?? 'Patch immediately'}`,
      confidence: 98, // CISA KEV is highest-fidelity source
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// Emerging Threats plain-text IP list parser
// Format: one IP per line, lines starting with # are comments
// ---------------------------------------------------------------------------
export function parseEmergingThreats(text: string, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const lines = text.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Strip CIDR notation if present
    const ip = trimmed.split('/')[0];
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) continue;

    iocs.push({
      value: ip,
      type: 'IPv4',
      feedSourceId,
      feedSourceName: 'Emerging Threats',
      tlp,
      firstSeen: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      tags: ['compromised', 'blocklist'],
      description: 'Compromised IP from Emerging Threats blocklist',
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// PhishTank parser
// API: GET https://data.phishtank.com/data/online-valid.json
// ---------------------------------------------------------------------------
export function parsePhishTank(data: Record<string, unknown>[], feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];

  for (const item of data) {
    const value = String(item.url ?? '').trim();
    if (!value) continue;

    iocs.push({
      value,
      type: 'URL',
      feedSourceId,
      feedSourceName: 'PhishTank',
      tlp,
      firstSeen: String(item.submission_time ?? new Date().toISOString()),
      lastSeen: String(item.verification_time ?? new Date().toISOString()),
      tags: ['phishing', 'verified'],
      description: `Verified phishing URL. Target: ${item.target ?? 'unknown'}`,
    });
  }
  return iocs;
}

// ---------------------------------------------------------------------------
// AbuseIPDB parser
// API: GET https://api.abuseipdb.com/api/v2/blacklist
// ---------------------------------------------------------------------------
export function parseAbuseIPDB(data: Record<string, unknown>, feedSourceId: string, tlp: TLPLevel): RawIOC[] {
  const iocs: RawIOC[] = [];
  const items = (data?.data as Record<string, unknown>[]) ?? [];

  for (const item of items) {
    const value = String(item.ipAddress ?? '').trim();
    if (!value) continue;

    iocs.push({
      value,
      type: 'IPv4',
      feedSourceId,
      feedSourceName: 'AbuseIPDB',
      tlp,
      firstSeen: String(item.lastReportedAt ?? new Date().toISOString()),
      lastSeen: String(item.lastReportedAt ?? new Date().toISOString()),
      tags: ['abuse', 'reported'],
      description: `Abuse confidence: ${item.abuseConfidenceScore ?? 0}%. Country: ${item.countryCode ?? 'unknown'}`,
      confidence: Number(item.abuseConfidenceScore ?? 50),
    });
  }
  return iocs;
}

// IOC Worker — Feed Source Configuration Registry

import { FeedSource } from './types';

/**
 * Configured feed sources.
 * Each source defines its URL, format, TLP, source weight (0–1),
 * and cron schedule for the scheduler.
 *
 * Source weights influence the confidence score:
 *   - Premium / high-fidelity feeds: 0.9–1.0
 *   - Community / open feeds:        0.5–0.75
 *   - Low-signal / noisy feeds:      0.2–0.4
 */
export const FEED_SOURCES: FeedSource[] = [
  {
    id: 'otx',
    name: 'AlienVault OTX',
    url: 'https://otx.alienvault.com/api/v1/indicators/export',
    format: 'json',
    sourceWeight: 0.85,
    tlp: 'GREEN',
    cronSchedule: '0 */6 * * *', // every 6 hours
    enabled: true,
    apiKeyEnvVar: 'OTX_API_KEY',
    headers: { 'X-OTX-API-KEY': '' }, // populated at runtime from env
  },
  {
    id: 'threatfox',
    name: 'ThreatFox',
    url: 'https://threatfox-api.abuse.ch/api/v1/',
    format: 'json',
    sourceWeight: 0.9,
    tlp: 'GREEN',
    cronSchedule: '30 */4 * * *', // every 4 hours offset by 30 min
    enabled: true,
  },
  {
    id: 'urlhaus',
    name: 'URLhaus',
    url: 'https://urlhaus-api.abuse.ch/v1/urls/recent/',
    format: 'json',
    sourceWeight: 0.8,
    tlp: 'GREEN',
    cronSchedule: '0 */2 * * *', // every 2 hours
    enabled: true,
  },
  {
    id: 'malwarebazaar',
    name: 'MalwareBazaar',
    url: 'https://mb-api.abuse.ch/api/v1/',
    format: 'json',
    sourceWeight: 0.9,
    tlp: 'GREEN',
    cronSchedule: '15 */3 * * *',
    enabled: true,
  },
  {
    id: 'feodo',
    name: 'Feodo Tracker',
    url: 'https://feodotracker.abuse.ch/downloads/ipblocklist.json',
    format: 'json',
    sourceWeight: 0.85,
    tlp: 'GREEN',
    cronSchedule: '0 */4 * * *',
    enabled: true,
  },
  {
    id: 'phishtank',
    name: 'PhishTank',
    url: 'https://data.phishtank.com/data/online-valid.json',
    format: 'json',
    sourceWeight: 0.75,
    tlp: 'GREEN',
    cronSchedule: '0 */6 * * *',
    enabled: true,
  },
  {
    id: 'abuseipdb',
    name: 'AbuseIPDB',
    url: 'https://api.abuseipdb.com/api/v2/blacklist',
    format: 'json',
    sourceWeight: 0.7,
    tlp: 'GREEN',
    cronSchedule: '0 */12 * * *',
    enabled: true,
    apiKeyEnvVar: 'ABUSEIPDB_API_KEY',
    headers: { Key: '' },
  },
  {
    id: 'cisa_kev',
    name: 'CISA KEV',
    url: 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
    format: 'json',
    sourceWeight: 1.0,
    tlp: 'WHITE',
    cronSchedule: '0 8 * * *', // daily at 08:00
    enabled: true,
  },
  {
    id: 'emerging_threats',
    name: 'Emerging Threats',
    url: 'https://rules.emergingthreats.net/blockrules/compromised-ips.txt',
    format: 'txt',
    sourceWeight: 0.75,
    tlp: 'GREEN',
    cronSchedule: '0 */8 * * *',
    enabled: true,
  },
  {
    id: 'virustotal',
    name: 'VirusTotal',
    url: 'https://www.virustotal.com/api/v3/feeds/files',
    format: 'json',
    sourceWeight: 0.95,
    tlp: 'AMBER',
    cronSchedule: '0 */6 * * *',
    enabled: false, // requires paid API key
    apiKeyEnvVar: 'VIRUSTOTAL_API_KEY',
    headers: { 'x-apikey': '' },
  },
];

/** Look up a feed source by its ID */
export function getFeedSourceById(id: string): FeedSource | undefined {
  return FEED_SOURCES.find((s) => s.id === id);
}

/** Return only enabled feed sources */
export function getEnabledFeedSources(): FeedSource[] {
  return FEED_SOURCES.filter((s) => s.enabled);
}

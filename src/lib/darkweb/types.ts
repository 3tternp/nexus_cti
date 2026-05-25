export type SourceType = 'breach_db' | 'telegram' | 'paste_site' | 'darkweb_forum';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type TLP = 'RED' | 'AMBER' | 'GREEN' | 'WHITE';
export type AlertFrequency = 'realtime' | 'daily' | 'weekly';
export type RuleType = 'domain' | 'username' | 'email' | 'keyword';

export interface LeakedCredential {
  id: string;
  email: string;
  username: string;
  domain: string;
  passwordMasked: string;
  passwordHash?: string;
  source: string;
  sourceType: SourceType;
  breachDate: string;
  discoveredDate: string;
  dataTypes: string[];
  severity: Severity;
  verified: boolean;
  tlp: TLP;
  telegramChannel?: string;
  pasteUrl?: string;
}

export interface TelegramPost {
  id: string;
  channelId: string;
  content: string;
  timestamp: string;
  credentialsFound: number;
  keywords: string[];
}

export interface TelegramChannel {
  id: string;
  name: string;
  handle: string;
  subscribers: number;
  category: string;
  riskScore: number;
  lastActivity: string;
  credDumpsCount: number;
  monitored: boolean;
  recentPosts: TelegramPost[];
}

export interface MonitoringRule {
  id: string;
  name: string;
  type: RuleType;
  value: string;
  enabled: boolean;
  alertFrequency: AlertFrequency;
  lastTriggered?: string;
  matchCount: number;
  createdAt: string;
}

export interface IntelSource {
  id: string;
  name: string;
  type: SourceType;
  enabled: boolean;
  recordCount: number;
  lastSync: string;
  reliability: number;
  description: string;
  icon: string;
}

export interface SearchQuery {
  query: string;
  searchType: 'domain' | 'username' | 'email';
  sources: string[];
  dateFrom?: string;
  dateTo?: string;
  severityFilter?: Severity[];
}

export interface SearchResult {
  query: SearchQuery;
  results: LeakedCredential[];
  totalFound: number;
  sourcesQueried: string[];
  searchedAt: string;
}

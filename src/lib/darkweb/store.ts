import type { LeakedCredential, MonitoringRule, SearchResult } from './types';
import { mockLeakedCredentials, mockMonitoringRules } from './mockData';

interface DarkwebStore {
  credentials: LeakedCredential[];
  monitoringRules: MonitoringRule[];
  searchHistory: SearchResult[];
}

const store: DarkwebStore = {
  credentials: [...mockLeakedCredentials],
  monitoringRules: [...mockMonitoringRules],
  searchHistory: [],
};

export function searchCredentials(
  query: string,
  searchType: 'domain' | 'username' | 'email',
): LeakedCredential[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return store.credentials.filter((c) => {
    if (searchType === 'domain') return c.domain.toLowerCase().includes(q);
    if (searchType === 'username') return c.username.toLowerCase().includes(q);
    if (searchType === 'email') return c.email.toLowerCase().includes(q);
    return false;
  });
}

export function getAllCredentials(): LeakedCredential[] {
  return store.credentials;
}

export function addCredential(cred: LeakedCredential): void {
  store.credentials.unshift(cred);
}

export function getMonitoringRules(): MonitoringRule[] {
  return store.monitoringRules;
}

export function addMonitoringRule(rule: MonitoringRule): void {
  store.monitoringRules.unshift(rule);
}

export function updateMonitoringRule(id: string, patch: Partial<MonitoringRule>): boolean {
  const idx = store.monitoringRules.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  store.monitoringRules[idx] = { ...store.monitoringRules[idx], ...patch };
  return true;
}

export function deleteMonitoringRule(id: string): boolean {
  const idx = store.monitoringRules.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  store.monitoringRules.splice(idx, 1);
  return true;
}

export function addSearchHistory(result: SearchResult): void {
  store.searchHistory.unshift(result);
  if (store.searchHistory.length > 50) store.searchHistory.pop();
}

export function getSearchHistory(): SearchResult[] {
  return store.searchHistory;
}

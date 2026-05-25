import { NextRequest, NextResponse } from 'next/server';
import {
  searchCredentials,
  getAllCredentials,
  addCredential,
  getMonitoringRules,
  addMonitoringRule,
  updateMonitoringRule,
  deleteMonitoringRule,
  addSearchHistory,
} from '@/lib/darkweb/store';
import type { LeakedCredential, MonitoringRule, SearchResult } from '@/lib/darkweb/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action') ?? 'all';

  if (action === 'rules') {
    return NextResponse.json({ rules: getMonitoringRules() });
  }

  return NextResponse.json({ credentials: getAllCredentials() });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === 'search') {
    const { query, searchType, sources } = body;
    if (!query || !searchType) {
      return NextResponse.json({ error: 'query and searchType are required' }, { status: 400 });
    }
    const results = searchCredentials(query, searchType);
    const searchResult: SearchResult = {
      query: { query, searchType, sources: sources ?? [] },
      results,
      totalFound: results.length,
      sourcesQueried: sources ?? [],
      searchedAt: new Date().toISOString(),
    };
    addSearchHistory(searchResult);
    return NextResponse.json(searchResult);
  }

  if (action === 'add_credential') {
    const cred = body.credential as LeakedCredential;
    if (!cred || !cred.email || !cred.domain) {
      return NextResponse.json({ error: 'Invalid credential object' }, { status: 400 });
    }
    cred.id = `cred-${Date.now()}`;
    cred.discoveredDate = new Date().toISOString().split('T')[0];
    addCredential(cred);
    return NextResponse.json({ success: true, credential: cred });
  }

  if (action === 'add_rule') {
    const rule = body.rule as MonitoringRule;
    if (!rule || !rule.value || !rule.type) {
      return NextResponse.json({ error: 'Invalid rule object' }, { status: 400 });
    }
    rule.id = `rule-${Date.now()}`;
    rule.createdAt = new Date().toISOString();
    rule.matchCount = 0;
    addMonitoringRule(rule);
    return NextResponse.json({ success: true, rule });
  }

  if (action === 'update_rule') {
    const { id, patch } = body;
    const ok = updateMonitoringRule(id, patch);
    if (!ok) return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  if (action === 'delete_rule') {
    const { id } = body;
    const ok = deleteMonitoringRule(id);
    if (!ok) return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

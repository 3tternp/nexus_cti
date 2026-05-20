'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, RefreshCw, Search, Radio, Link as LinkIcon, ShieldAlert } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Toggle from '@/components/ui/Toggle';

type FeedStatus = 'healthy' | 'degraded' | 'paused' | 'error';

interface FeedSource {
  id: string;
  name: string;
  type: 'STIX/TAXII' | 'CSV' | 'JSON' | 'API' | 'TXT';
  url: string;
  enabled: boolean;
  status: FeedStatus;
  schedule: string;
  lastFetch: string;
  lastIngestCount: number;
}

const statusVariant = (s: FeedStatus) => {
  if (s === 'healthy') return 'healthy' as const;
  if (s === 'degraded') return 'degraded' as const;
  if (s === 'paused') return 'paused' as const;
  return 'error' as const;
};

const initialFeeds: FeedSource[] = [
  {
    id: 'feed-otx',
    name: 'AlienVault OTX',
    type: 'API',
    url: 'https://otx.alienvault.com/api/v1/indicators/export',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 15m',
    lastFetch: '2026-05-15 04:10Z',
    lastIngestCount: 842,
  },
  {
    id: 'feed-threatfox',
    name: 'ThreatFox',
    type: 'CSV',
    url: 'https://threatfox.abuse.ch/export/csv/recent/',
    enabled: true,
    status: 'degraded',
    schedule: 'Hourly',
    lastFetch: '2026-05-15 03:00Z',
    lastIngestCount: 217,
  },
  {
    id: 'feed-urlhaus-online',
    name: 'URLhaus Online Malware URLs',
    type: 'CSV',
    url: 'https://urlhaus.abuse.ch/downloads/csv_online/',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 30m',
    lastFetch: '2026-05-20 07:20Z',
    lastIngestCount: 1184,
  },
  {
    id: 'feed-feodo-c2',
    name: 'Feodo Tracker Botnet C2',
    type: 'CSV',
    url: 'https://feodotracker.abuse.ch/downloads/ipblocklist.csv',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 30m',
    lastFetch: '2026-05-20 07:15Z',
    lastIngestCount: 64,
  },
  {
    id: 'feed-sslbl-certs',
    name: 'SSLBL Malicious SSL Certificates',
    type: 'CSV',
    url: 'https://sslbl.abuse.ch/blacklist/sslblacklist.csv',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 15m',
    lastFetch: '2026-05-20 07:18Z',
    lastIngestCount: 421,
  },
  {
    id: 'feed-sslbl-ja3',
    name: 'SSLBL JA3 Fingerprints',
    type: 'CSV',
    url: 'https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 30m',
    lastFetch: '2026-05-20 07:10Z',
    lastIngestCount: 39,
  },
  {
    id: 'feed-phishtank',
    name: 'PhishTank Online Valid Phishing',
    type: 'CSV',
    url: 'http://data.phishtank.com/data/online-valid.csv',
    enabled: true,
    status: 'degraded',
    schedule: 'Hourly',
    lastFetch: '2026-05-20 06:30Z',
    lastIngestCount: 312,
  },
  {
    id: 'feed-openphish-community',
    name: 'OpenPhish Community Feed',
    type: 'TXT',
    url: 'https://openphish.com/feed.txt',
    enabled: true,
    status: 'healthy',
    schedule: 'Every 12h',
    lastFetch: '2026-05-20 00:05Z',
    lastIngestCount: 86,
  },
  {
    id: 'feed-emerging-threats-compromised',
    name: 'Emerging Threats Compromised IPs',
    type: 'TXT',
    url: 'https://rules.emergingthreats.net/blockrules/compromised-ips.txt',
    enabled: true,
    status: 'healthy',
    schedule: 'Daily',
    lastFetch: '2026-05-20 00:10Z',
    lastIngestCount: 194,
  },
  {
    id: 'feed-cisa-kev',
    name: 'CISA KEV',
    type: 'JSON',
    url: 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
    enabled: true,
    status: 'healthy',
    schedule: 'Daily',
    lastFetch: '2026-05-15 00:05Z',
    lastIngestCount: 12,
  },
  {
    id: 'feed-taxii-misp',
    name: 'MISP TAXII 2.1',
    type: 'STIX/TAXII',
    url: 'https://taxii.example.local/collections/cti',
    enabled: false,
    status: 'paused',
    schedule: 'Every 30m',
    lastFetch: '—',
    lastIngestCount: 0,
  },
];

export default function FeedManagerContent() {
  const searchParams = useSearchParams();
  const [feeds, setFeeds] = useState<FeedSource[]>(initialFeeds);
  const [query, setQuery] = useState(searchParams.get('search') ?? searchParams.get('feed') ?? '');
  const [lastAutoRefresh, setLastAutoRefresh] = useState('Waiting for first 5m cycle');
  const [createOpen, setCreateOpen] = useState(false);
  const [newFeed, setNewFeed] = useState<{
    name: string;
    type: FeedSource['type'];
    url: string;
    schedule: string;
  }>({
    name: '',
    type: 'API',
    url: '',
    schedule: 'Hourly',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feeds.filter((f) => {
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        f.url.toLowerCase().includes(q)
      );
    });
  }, [feeds, query]);

  const refreshEnabledFeeds = () => {
    const now = new Date();
    const ts = now.toISOString().slice(0, 16).replace('T', ' ') + 'Z';
    setFeeds((prev) =>
      prev.map((f) => {
        if (!f.enabled) return f;
        const variance = 0.85 + Math.random() * 0.35;
        return {
          ...f,
          lastFetch: ts,
          lastIngestCount: Math.max(1, Math.round(f.lastIngestCount * variance)),
          status: f.status === 'error' ? 'degraded' : f.status,
        };
      })
    );
    setLastAutoRefresh(ts);
  };

  useEffect(() => {
    const timer = window.setInterval(refreshEnabledFeeds, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const setEnabled = (id: string, enabled: boolean) => {
    setFeeds((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const status: FeedStatus = enabled
          ? f.status === 'paused'
            ? 'healthy'
            : f.status
          : 'paused';
        const lastFetch = enabled
          ? f.lastFetch === '—'
            ? new Date().toISOString().slice(0, 16).replace('T', ' ') + 'Z'
            : f.lastFetch
          : f.lastFetch;
        return { ...f, enabled, status, lastFetch };
      })
    );
  };

  const runNow = (id: string) => {
    setFeeds((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (!f.enabled) return f;
        const now = new Date();
        const ts = now.toISOString().slice(0, 16).replace('T', ' ') + 'Z';
        const count = Math.max(0, Math.round(f.lastIngestCount * (0.6 + Math.random() * 0.8)));
        return { ...f, lastFetch: ts, lastIngestCount: count, status: 'healthy' };
      })
    );
  };

  const handleCreate = () => {
    const name = newFeed.name.trim();
    const url = newFeed.url.trim();
    if (!name || !url) return;

    const id = `feed-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now()}`;
    const created: FeedSource = {
      id,
      name,
      type: newFeed.type,
      url,
      enabled: true,
      status: 'healthy',
      schedule: newFeed.schedule.trim() || 'Hourly',
      lastFetch: new Date().toISOString().slice(0, 16).replace('T', ' ') + 'Z',
      lastIngestCount: Math.round(50 + Math.random() * 250),
    };
    setFeeds((prev) => [created, ...prev]);
    setNewFeed({ name: '', type: 'API', url: '', schedule: 'Hourly' });
    setCreateOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Feed Manager</h1>
            <p className="text-sm text-muted-foreground">
              Configure ingestion sources and monitor collection health
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> Add feed
          </button>
        </div>

        <div className="card-elevated p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search feeds by name, type, or URL..."
                className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <span className="text-xs text-muted-foreground font-mono-data">
              {filtered.length} feeds
            </span>
            <span className="hidden lg:inline text-xs text-muted-foreground font-mono-data">
              Auto-refresh: 5m · Last {lastAutoRefresh}
            </span>
          </div>
        </div>

        <div className="card-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Feed
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Schedule
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Last Fetch
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Last Ingest
                  </th>
                  <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide w-40">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((f, idx) => (
                  <tr
                    key={f.id}
                    className={`border-b border-border/50 ${idx % 2 === 0 ? 'bg-muted/10' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                          <Radio size={16} className="text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{f.name}</p>
                          <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                            <LinkIcon size={12} className="flex-shrink-0" />
                            {f.url}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold font-mono-data text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                        {f.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(f.status)} dot>
                        {f.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{f.schedule}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono-data text-muted-foreground">
                        {f.lastFetch}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono-data text-foreground">
                        {f.lastIngestCount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Toggle checked={f.enabled} onChange={(v) => setEnabled(f.id, v)} />
                        <button
                          type="button"
                          onClick={() => runNow(f.id)}
                          disabled={!f.enabled}
                          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-muted text-foreground text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <RefreshCw size={12} /> Run now
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center">
                      <p className="text-sm font-semibold text-foreground">No feeds found</p>
                      <p className="text-xs text-muted-foreground mt-1">Try a different query.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <ShieldAlert size={14} />
              <span className="text-xs font-semibold uppercase tracking-wide">Degraded Feeds</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">
              {feeds.filter((f) => f.status === 'degraded' || f.status === 'error').length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Feeds requiring attention</p>
          </div>
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Radio size={14} />
              <span className="text-xs font-semibold uppercase tracking-wide">Enabled Feeds</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">
              {feeds.filter((f) => f.enabled).length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Actively ingesting</p>
          </div>
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw size={14} />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Last Hour Ingest
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-foreground">
              {feeds
                .filter((f) => f.enabled)
                .reduce((sum, f) => sum + f.lastIngestCount, 0)
                .toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Demo aggregation across sources</p>
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Feed Source"
        size="md"
      >
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Name</label>
            <input
              value={newFeed.name}
              onChange={(e) => setNewFeed((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Internal TAXII"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Type</label>
              <select
                value={newFeed.type}
                onChange={(e) => setNewFeed((p) => ({ ...p, type: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="API">API</option>
                <option value="JSON">JSON</option>
                <option value="CSV">CSV</option>
                <option value="TXT">TXT</option>
                <option value="STIX/TAXII">STIX/TAXII</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Schedule</label>
              <input
                value={newFeed.schedule}
                onChange={(e) => setNewFeed((p) => ({ ...p, schedule: e.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Hourly"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">URL</label>
            <input
              value={newFeed.url}
              onChange={(e) => setNewFeed((p) => ({ ...p, url: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="https://..."
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-3 py-2 rounded-md bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreate}
              className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Add feed
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

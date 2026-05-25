'use client';

import React, { useState } from 'react';
import { Database, ToggleLeft, ToggleRight, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { mockIntelSources } from '@/lib/darkweb/mockData';
import type { IntelSource } from '@/lib/darkweb/types';

const sourceTypeColors: Record<string, string> = {
  breach_db: 'text-info bg-info/10 border-info/30',
  telegram: 'text-primary bg-primary/10 border-primary/30',
  paste_site: 'text-warning bg-warning/10 border-warning/30',
  darkweb_forum: 'text-danger bg-danger/10 border-danger/30',
};

const sourceTypeLabels: Record<string, string> = {
  breach_db: 'Breach DB',
  telegram: 'Telegram',
  paste_site: 'Paste Site',
  darkweb_forum: 'Dark Web Forum',
};

function formatCount(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  return (n / 1e3).toFixed(0) + 'K';
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function IntelSourcesPanel() {
  const [sources, setSources] = useState<IntelSource[]>(mockIntelSources);
  const [syncing, setSyncing] = useState<string | null>(null);

  function toggleSource(id: string) {
    setSources((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  }

  async function triggerSync(id: string) {
    setSyncing(id);
    await new Promise((r) => setTimeout(r, 1400));
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, lastSync: new Date().toISOString() } : s)),
    );
    setSyncing(null);
  }

  const enabledCount = sources.filter((s) => s.enabled).length;
  const totalRecords = sources.filter((s) => s.enabled).reduce((acc, s) => acc + s.recordCount, 0);

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-lg px-4 py-3 text-center">
          <p className="text-lg font-bold text-primary">{enabledCount}/{sources.length}</p>
          <p className="text-2xs text-muted-foreground">Active Sources</p>
        </div>
        <div className="bg-card border border-border rounded-lg px-4 py-3 text-center">
          <p className="text-lg font-bold text-foreground">{formatCount(totalRecords)}</p>
          <p className="text-2xs text-muted-foreground">Indexed Records</p>
        </div>
        <div className="bg-card border border-border rounded-lg px-4 py-3 text-center">
          <p className="text-lg font-bold text-success">
            {Math.round(sources.filter((s) => s.enabled).reduce((a, s) => a + s.reliability, 0) / Math.max(enabledCount, 1))}%
          </p>
          <p className="text-2xs text-muted-foreground">Avg Reliability</p>
        </div>
      </div>

      {/* Source cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sources.map((src) => (
          <div
            key={src.id}
            className={`border rounded-lg p-4 transition-all ${src.enabled ? 'border-border bg-card' : 'border-border/40 bg-muted/10 opacity-60'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0 text-xs font-bold ${sourceTypeColors[src.type]}`}>
                  {src.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">{src.name}</p>
                  <span className={`inline-flex text-2xs font-medium px-1.5 py-0.5 rounded border ${sourceTypeColors[src.type]}`}>
                    {sourceTypeLabels[src.type]}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={() => triggerSync(src.id)}
                  disabled={!src.enabled || syncing === src.id}
                  className="text-muted-foreground hover:text-primary disabled:opacity-40 transition-colors"
                  title="Sync now"
                >
                  <RefreshCw size={13} className={syncing === src.id ? 'animate-spin text-primary' : ''} />
                </button>
                <button onClick={() => toggleSource(src.id)}>
                  {src.enabled
                    ? <ToggleRight size={20} className="text-primary" />
                    : <ToggleLeft size={20} className="text-muted-foreground" />}
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs text-muted-foreground leading-relaxed line-clamp-2">{src.description}</p>

            <div className="mt-3 flex flex-wrap gap-3 text-2xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Database size={10} />
                {formatCount(src.recordCount)} records
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                {src.enabled ? <CheckCircle size={10} className="text-success" /> : <XCircle size={10} className="text-muted-foreground" />}
                {syncing === src.id ? 'Syncing…' : `Synced ${timeAgo(src.lastSync)}`}
              </div>
              {/* Reliability bar */}
              <div className="flex items-center gap-1.5 ml-auto">
                <span className="text-muted-foreground">Reliability</span>
                <div className="w-16 h-1 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${src.reliability >= 90 ? 'bg-success' : src.reliability >= 75 ? 'bg-warning' : 'bg-danger'}`}
                    style={{ width: `${src.reliability}%` }}
                  />
                </div>
                <span className="text-foreground font-semibold">{src.reliability}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

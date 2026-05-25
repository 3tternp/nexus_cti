'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { RefreshCw, Filter } from 'lucide-react';
import type { LeakedCredential, Severity, SourceType } from '@/lib/darkweb/types';
import LeakedCredentialsTable from './LeakedCredentialsTable';

const severities: Severity[] = ['critical', 'high', 'medium', 'low'];
const sourceTypes: { value: SourceType; label: string }[] = [
  { value: 'breach_db', label: 'Breach DB' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'paste_site', label: 'Paste Site' },
  { value: 'darkweb_forum', label: 'Dark Web' },
];

export default function AllLeaksPanel() {
  const [credentials, setCredentials] = useState<LeakedCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [sevFilter, setSevFilter] = useState<Severity[]>([]);
  const [typeFilter, setTypeFilter] = useState<SourceType[]>([]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/darkweb-monitoring');
      const data = await res.json();
      setCredentials(data.credentials ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return credentials.filter((c) => {
      if (sevFilter.length > 0 && !sevFilter.includes(c.severity)) return false;
      if (typeFilter.length > 0 && !typeFilter.includes(c.sourceType)) return false;
      return true;
    });
  }, [credentials, sevFilter, typeFilter]);

  function toggleSev(s: Severity) {
    setSevFilter((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  }

  function toggleType(t: SourceType) {
    setTypeFilter((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  }

  const sevColors: Record<Severity, string> = {
    critical: 'text-danger border-danger/40 bg-danger/10',
    high: 'text-warning border-warning/40 bg-warning/10',
    medium: 'text-info border-info/40 bg-info/10',
    low: 'text-muted-foreground border-border bg-muted',
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold text-foreground">Filters</span>
          {(sevFilter.length > 0 || typeFilter.length > 0) && (
            <button
              onClick={() => { setSevFilter([]); setTypeFilter([]); }}
              className="ml-auto text-2xs text-primary hover:text-primary/80"
            >
              Clear all
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-2xs text-muted-foreground uppercase tracking-wider font-medium mb-1.5">Severity</p>
            <div className="flex flex-wrap gap-1.5">
              {severities.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSev(s)}
                  className={`px-2.5 py-1 rounded border text-2xs font-semibold transition-all ${
                    sevFilter.includes(s) ? sevColors[s] : 'text-muted-foreground border-border bg-muted hover:text-foreground'
                  }`}
                >
                  {s.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-2xs text-muted-foreground uppercase tracking-wider font-medium mb-1.5">Source Type</p>
            <div className="flex flex-wrap gap-1.5">
              {sourceTypes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => toggleType(t.value)}
                  className={`px-2.5 py-1 rounded border text-2xs font-medium transition-all ${
                    typeFilter.includes(t.value)
                      ? 'text-primary border-primary/40 bg-primary/10'
                      : 'text-muted-foreground border-border bg-muted hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="text-sm font-semibold text-foreground">
            Leaked Credentials{' '}
            <span className="text-muted-foreground font-normal text-xs">
              ({filtered.length} of {credentials.length})
            </span>
          </span>
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw size={24} className="text-primary mx-auto animate-spin mb-2" />
            <p className="text-sm text-muted-foreground">Loading leaked credentials…</p>
          </div>
        ) : (
          <LeakedCredentialsTable credentials={filtered} />
        )}
      </div>
    </div>
  );
}

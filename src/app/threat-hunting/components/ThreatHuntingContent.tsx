'use client';

import React, { useMemo, useState } from 'react';
import { Play, Square, Search, Activity, Plus, Database, Filter } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

type HuntStatus = 'idle' | 'running' | 'completed' | 'failed';

interface Hunt {
  id: string;
  name: string;
  datasource: 'EDR' | 'SIEM' | 'Proxy' | 'DNS';
  query: string;
  minConfidence: number;
  status: HuntStatus;
  startedAt: string;
  finishedAt: string;
  hits: number;
}

interface HuntHit {
  id: string;
  huntId: string;
  timestamp: string;
  host: string;
  user: string;
  ioc: string;
  severity: 'low' | 'medium' | 'high';
  note: string;
}

const statusBadge = (s: HuntStatus) => {
  if (s === 'running') return { variant: 'warning' as const, dot: true };
  if (s === 'completed') return { variant: 'success' as const, dot: true };
  if (s === 'failed') return { variant: 'danger' as const, dot: true };
  return { variant: 'default' as const, dot: true };
};

const severityBadge = (s: HuntHit['severity']) => {
  if (s === 'high') return 'danger' as const;
  if (s === 'medium') return 'warning' as const;
  return 'default' as const;
};

const initialHunts: Hunt[] = [
  {
    id: 'hunt-beaconing-dns',
    name: 'Suspicious DNS beaconing',
    datasource: 'DNS',
    query: 'rare_subdomain AND high_entropy',
    minConfidence: 70,
    status: 'completed',
    startedAt: '2026-05-14 18:20Z',
    finishedAt: '2026-05-14 18:22Z',
    hits: 8,
  },
  {
    id: 'hunt-proxy-otx',
    name: 'Proxy hits on OTX domains',
    datasource: 'Proxy',
    query: 'domain IN threat_feed(otx) AND action=allowed',
    minConfidence: 60,
    status: 'idle',
    startedAt: '—',
    finishedAt: '—',
    hits: 0,
  },
  {
    id: 'hunt-edr-powershell',
    name: 'PowerShell download cradle',
    datasource: 'EDR',
    query: 'process=powershell AND commandline CONTAINS "IEX("',
    minConfidence: 80,
    status: 'idle',
    startedAt: '—',
    finishedAt: '—',
    hits: 0,
  },
];

const initialHits: HuntHit[] = [
  { id: 'hit-1', huntId: 'hunt-beaconing-dns', timestamp: '2026-05-14 18:21Z', host: 'WS-1042', user: 'j.santos', ioc: 'vjackal-sync[.]com', severity: 'high', note: 'Beaconing pattern consistent with known infra reuse' },
  { id: 'hit-2', huntId: 'hunt-beaconing-dns', timestamp: '2026-05-14 18:21Z', host: 'WS-1189', user: 'm.reyes', ioc: 'cdn-verify[.]net', severity: 'medium', note: 'Check proxy logs for follow-on stage' },
];

export default function ThreatHuntingContent() {
  const [hunts, setHunts] = useState<Hunt[]>(initialHunts);
  const [hits, setHits] = useState<HuntHit[]>(initialHits);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(initialHunts[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [newHunt, setNewHunt] = useState<{ name: string; datasource: Hunt['datasource']; query: string; minConfidence: number }>({
    name: '',
    datasource: 'SIEM',
    query: '',
    minConfidence: 70,
  });

  const filteredHunts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hunts.filter((h) => !q || h.name.toLowerCase().includes(q) || h.query.toLowerCase().includes(q) || h.datasource.toLowerCase().includes(q));
  }, [hunts, query]);

  const selected = useMemo(() => hunts.find((h) => h.id === selectedId) ?? filteredHunts[0] ?? null, [hunts, selectedId, filteredHunts]);

  const selectedHits = useMemo(() => {
    if (!selected) return [];
    return hits.filter((x) => x.huntId === selected.id);
  }, [hits, selected]);

  const nowTs = () => new Date().toISOString().slice(0, 16).replace('T', ' ') + 'Z';

  const startHunt = (id: string) => {
    setHunts((prev) => prev.map((h) => (h.id === id ? { ...h, status: 'running', startedAt: nowTs(), finishedAt: '—', hits: 0 } : h)));
    setTimeout(() => {
      const hitsCount = Math.round(2 + Math.random() * 12);
      setHunts((prev) => prev.map((h) => (h.id === id ? { ...h, status: 'completed', finishedAt: nowTs(), hits: hitsCount } : h)));
      const newHits: HuntHit[] = Array.from({ length: hitsCount }, (_, i) => {
        const high = Math.random() > 0.82;
        const medium = !high && Math.random() > 0.55;
        const severity: HuntHit['severity'] = high ? 'high' : medium ? 'medium' : 'low';
        return {
          id: `hit-${id}-${Date.now()}-${i}`,
          huntId: id,
          timestamp: nowTs(),
          host: `WS-${1000 + Math.floor(Math.random() * 900)}`,
          user: ['m.reyes', 'j.santos', 'a.chen', 's.patel'][Math.floor(Math.random() * 4)],
          ioc: ['vjackal-sync[.]com', 'oxide-updates[.]org', 'cdn-verify[.]net', 'login-check[.]cloud'][Math.floor(Math.random() * 4)],
          severity,
          note: severity === 'high' ? 'Immediate triage recommended' : severity === 'medium' ? 'Validate with endpoint telemetry' : 'Low-fidelity hit; correlate with other signals',
        };
      });
      setHits((prev) => [...newHits, ...prev]);
    }, 1100);
  };

  const stopHunt = (id: string) => {
    setHunts((prev) => prev.map((h) => (h.id === id ? { ...h, status: 'failed', finishedAt: nowTs() } : h)));
  };

  const handleCreate = () => {
    const name = newHunt.name.trim();
    const q = newHunt.query.trim();
    if (!name || !q) return;

    const id = `hunt-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now()}`;
    const created: Hunt = {
      id,
      name,
      datasource: newHunt.datasource,
      query: q,
      minConfidence: Math.max(0, Math.min(100, Math.round(newHunt.minConfidence))),
      status: 'idle',
      startedAt: '—',
      finishedAt: '—',
      hits: 0,
    };
    setHunts((prev) => [created, ...prev]);
    setSelectedId(id);
    setNewHunt({ name: '', datasource: 'SIEM', query: '', minConfidence: 70 });
    setCreateOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Threat Hunting</h1>
            <p className="text-sm text-muted-foreground">Run hunts across telemetry sources and triage hits</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> New hunt
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-3">
            <div className="card-elevated p-4">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search hunts..."
                  className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Hunts</p>
                <span className="text-xs font-mono-data text-muted-foreground">{filteredHunts.length}</span>
              </div>
              <div className="divide-y divide-border">
                {filteredHunts.map((h) => {
                  const active = selected?.id === h.id;
                  const sb = statusBadge(h.status);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedId(h.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors ${active ? 'bg-primary/8' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{h.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{h.datasource} · min conf {h.minConfidence}</p>
                        </div>
                        <Badge variant={sb.variant} dot={sb.dot}>{h.status}</Badge>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground font-mono-data truncate">{h.query}</p>
                    </button>
                  );
                })}
                {filteredHunts.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-foreground">No hunts found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different query.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="card-elevated p-5">
              {!selected ? (
                <div className="py-12 text-center">
                  <Activity size={20} className="text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground">Select a hunt</p>
                  <p className="text-xs text-muted-foreground mt-1">Choose a hunt from the list to view details and results.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-foreground truncate">{selected.name}</p>
                      <p className="text-sm text-muted-foreground">{selected.datasource} · min confidence {selected.minConfidence}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusBadge(selected.status).variant} dot>{selected.status}</Badge>
                      {selected.status !== 'running' ? (
                        <button
                          type="button"
                          onClick={() => startHunt(selected.id)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                        >
                          <Play size={14} /> Run
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => stopHunt(selected.id)}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-danger/15 text-danger text-sm font-semibold hover:bg-danger/20 transition-colors"
                        >
                          <Square size={14} /> Stop
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Database size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Started</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">{selected.startedAt}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Database size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Finished</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">{selected.finishedAt}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Filter size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Hits</span>
                      </div>
                      <p className="mt-2 text-2xl font-bold text-foreground">{selected.hits}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Query</p>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border">
                      <p className="text-sm font-mono-data text-foreground break-words">{selected.query}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Results</p>
                    <div className="card-elevated overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border bg-muted/30">
                              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Time</th>
                              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Host</th>
                              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">User</th>
                              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">IOC</th>
                              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Severity</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedHits.slice(0, 25).map((hit, idx) => (
                              <tr key={hit.id} className={`border-b border-border/50 ${idx % 2 === 0 ? 'bg-muted/10' : ''}`}>
                                <td className="px-4 py-3 text-xs font-mono-data text-muted-foreground whitespace-nowrap">{hit.timestamp}</td>
                                <td className="px-4 py-3 text-xs text-foreground">{hit.host}</td>
                                <td className="px-4 py-3 text-xs text-muted-foreground">{hit.user}</td>
                                <td className="px-4 py-3 text-xs font-mono-data text-foreground">{hit.ioc}</td>
                                <td className="px-4 py-3">
                                  <Badge variant={severityBadge(hit.severity)}>{hit.severity}</Badge>
                                </td>
                              </tr>
                            ))}
                            {selectedHits.length === 0 && (
                              <tr>
                                <td colSpan={5} className="px-4 py-10 text-center">
                                  <p className="text-sm font-semibold text-foreground">No results yet</p>
                                  <p className="text-xs text-muted-foreground mt-1">Run the hunt to populate results.</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Hunt" size="lg">
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1">Name</label>
              <input
                value={newHunt.name}
                onChange={(e) => setNewHunt((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g., Rare outbound connections"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Datasource</label>
              <select
                value={newHunt.datasource}
                onChange={(e) => setNewHunt((p) => ({ ...p, datasource: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="SIEM">SIEM</option>
                <option value="EDR">EDR</option>
                <option value="Proxy">Proxy</option>
                <option value="DNS">DNS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Query</label>
            <textarea
              value={newHunt.query}
              onChange={(e) => setNewHunt((p) => ({ ...p, query: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-28 font-mono-data"
              placeholder="Write your hunt query..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Min confidence</label>
              <input
                type="number"
                min={0}
                max={100}
                value={newHunt.minConfidence}
                onChange={(e) => setNewHunt((p) => ({ ...p, minConfidence: Number(e.target.value) }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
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
              Create hunt
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

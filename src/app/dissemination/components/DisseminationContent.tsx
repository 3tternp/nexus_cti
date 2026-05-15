'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Send, Share2, CheckCircle2, AlertTriangle, Clock, Search } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Toggle from '@/components/ui/Toggle';

type ConnectorStatus = 'connected' | 'degraded' | 'offline';
type JobStatus = 'queued' | 'sent' | 'failed';

interface Connector {
  id: string;
  name: string;
  type: 'SIEM' | 'SOAR' | 'MISP' | 'TAXII';
  endpoint: string;
  enabled: boolean;
  status: ConnectorStatus;
  lastDelivery: string;
  lastError: string;
}

interface DisseminationJob {
  id: string;
  destinationId: string;
  destinationName: string;
  payload: 'IOC bundle' | 'Campaign summary' | 'Actor brief';
  tlp: 'WHITE' | 'GREEN' | 'AMBER' | 'RED';
  createdAt: string;
  status: JobStatus;
}

const connectorBadge = (s: ConnectorStatus) => {
  if (s === 'connected') return { variant: 'success' as const, dot: true, label: 'connected' };
  if (s === 'degraded') return { variant: 'warning' as const, dot: true, label: 'degraded' };
  return { variant: 'danger' as const, dot: true, label: 'offline' };
};

const jobBadge = (s: JobStatus) => {
  if (s === 'sent') return { variant: 'success' as const, dot: true };
  if (s === 'failed') return { variant: 'danger' as const, dot: true };
  return { variant: 'warning' as const, dot: true };
};

const tlpVariant = (tlp: DisseminationJob['tlp']) => {
  if (tlp === 'WHITE') return 'tlp-white' as const;
  if (tlp === 'GREEN') return 'tlp-green' as const;
  if (tlp === 'AMBER') return 'tlp-amber' as const;
  return 'tlp-red' as const;
};

const initialConnectors: Connector[] = [
  {
    id: 'con-splunk',
    name: 'Splunk ES',
    type: 'SIEM',
    endpoint: 'https://splunk.example.local:8089/services/cti',
    enabled: true,
    status: 'connected',
    lastDelivery: '2026-05-15 03:58Z',
    lastError: '—',
  },
  {
    id: 'con-cortex',
    name: 'Cortex XSOAR',
    type: 'SOAR',
    endpoint: 'https://xsoar.example.local/api/cti',
    enabled: true,
    status: 'degraded',
    lastDelivery: '2026-05-15 01:12Z',
    lastError: 'Rate-limited (HTTP 429)',
  },
  {
    id: 'con-misp',
    name: 'MISP',
    type: 'MISP',
    endpoint: 'https://misp.example.local/events',
    enabled: false,
    status: 'offline',
    lastDelivery: '—',
    lastError: 'Disabled',
  },
  {
    id: 'con-taxii',
    name: 'TAXII 2.1 Collection',
    type: 'TAXII',
    endpoint: 'https://taxii.example.local/collections/public',
    enabled: true,
    status: 'connected',
    lastDelivery: '2026-05-14 23:10Z',
    lastError: '—',
  },
];

const initialJobs: DisseminationJob[] = [
  { id: 'job-1', destinationId: 'con-splunk', destinationName: 'Splunk ES', payload: 'IOC bundle', tlp: 'AMBER', createdAt: '2026-05-15 03:58Z', status: 'sent' },
  { id: 'job-2', destinationId: 'con-cortex', destinationName: 'Cortex XSOAR', payload: 'Campaign summary', tlp: 'GREEN', createdAt: '2026-05-15 01:12Z', status: 'failed' },
  { id: 'job-3', destinationId: 'con-taxii', destinationName: 'TAXII 2.1 Collection', payload: 'Actor brief', tlp: 'WHITE', createdAt: '2026-05-14 23:10Z', status: 'sent' },
];

export default function DisseminationContent() {
  const [connectors, setConnectors] = useState<Connector[]>(initialConnectors);
  const [jobs, setJobs] = useState<DisseminationJob[]>(initialJobs);
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newJob, setNewJob] = useState<{ destinationId: string; payload: DisseminationJob['payload']; tlp: DisseminationJob['tlp'] }>({
    destinationId: initialConnectors[0]?.id ?? '',
    payload: 'IOC bundle',
    tlp: 'GREEN',
  });

  const filteredConnectors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return connectors.filter((c) => !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q) || c.endpoint.toLowerCase().includes(q));
  }, [connectors, query]);

  const nowTs = () => new Date().toISOString().slice(0, 16).replace('T', ' ') + 'Z';

  const setEnabled = (id: string, enabled: boolean) => {
    setConnectors((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const status: ConnectorStatus = enabled ? (c.status === 'offline' ? 'degraded' : c.status) : 'offline';
        const lastError = enabled ? (c.lastError === 'Disabled' ? '—' : c.lastError) : 'Disabled';
        return { ...c, enabled, status, lastError };
      }),
    );
  };

  const sendTest = (id: string) => {
    const dest = connectors.find((c) => c.id === id);
    if (!dest || !dest.enabled) return;

    const fail = dest.status === 'degraded' && Math.random() > 0.55;
    const createdAt = nowTs();
    const job: DisseminationJob = {
      id: `job-${Date.now()}`,
      destinationId: id,
      destinationName: dest.name,
      payload: 'IOC bundle',
      tlp: 'GREEN',
      createdAt,
      status: fail ? 'failed' : 'sent',
    };
    setJobs((prev) => [job, ...prev]);
    setConnectors((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (fail) return { ...c, status: 'degraded', lastError: 'Test delivery failed', lastDelivery: c.lastDelivery };
        return { ...c, status: 'connected', lastError: '—', lastDelivery: createdAt };
      }),
    );
  };

  const handleCreateJob = () => {
    const dest = connectors.find((c) => c.id === newJob.destinationId);
    if (!dest) return;

    const job: DisseminationJob = {
      id: `job-${Date.now()}`,
      destinationId: dest.id,
      destinationName: dest.name,
      payload: newJob.payload,
      tlp: newJob.tlp,
      createdAt: nowTs(),
      status: 'queued',
    };
    setJobs((prev) => [job, ...prev]);
    setCreateOpen(false);

    setTimeout(() => {
      setJobs((prev) =>
        prev.map((j) => {
          if (j.id !== job.id) return j;
          if (!dest.enabled) return { ...j, status: 'failed' };
          const shouldFail = dest.status === 'offline' || (dest.status === 'degraded' && Math.random() > 0.6);
          return { ...j, status: shouldFail ? 'failed' : 'sent' };
        }),
      );
    }, 900);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dissemination</h1>
            <p className="text-sm text-muted-foreground">Deliver intelligence to downstream systems (SIEM, SOAR, MISP, TAXII)</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> New delivery
          </button>
        </div>

        <div className="card-elevated p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search connectors..."
                className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <span className="text-xs text-muted-foreground font-mono-data">{filteredConnectors.length} connectors</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="card-elevated overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Connectors</p>
              <Share2 size={14} className="text-muted-foreground" />
            </div>
            <div className="divide-y divide-border">
              {filteredConnectors.map((c) => {
                const b = connectorBadge(c.status);
                return (
                  <div key={c.id} className="px-4 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{c.type} · {c.endpoint}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <Badge variant={b.variant} dot={b.dot}>{b.label}</Badge>
                          <span className="text-xs text-muted-foreground font-mono-data">last: {c.lastDelivery}</span>
                          {c.lastError !== '—' && (
                            <span className="text-xs text-danger">{c.lastError}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Toggle checked={c.enabled} onChange={(v) => setEnabled(c.id, v)} />
                        <button
                          type="button"
                          onClick={() => sendTest(c.id)}
                          disabled={!c.enabled}
                          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-muted text-foreground text-xs font-semibold hover:bg-muted/70 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Send size={12} /> Test
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-elevated overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Delivery Queue</p>
              <span className="text-xs font-mono-data text-muted-foreground">{jobs.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Time</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Destination</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Payload</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">TLP</th>
                    <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 20).map((j, idx) => {
                    const jb = jobBadge(j.status);
                    const icon = j.status === 'sent' ? <CheckCircle2 size={12} className="text-success" /> : j.status === 'failed' ? <AlertTriangle size={12} className="text-danger" /> : <Clock size={12} className="text-warning" />;
                    return (
                      <tr key={j.id} className={`border-b border-border/50 ${idx % 2 === 0 ? 'bg-muted/10' : ''}`}>
                        <td className="px-4 py-3 text-xs font-mono-data text-muted-foreground whitespace-nowrap">{j.createdAt}</td>
                        <td className="px-4 py-3 text-xs text-foreground">{j.destinationName}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{j.payload}</td>
                        <td className="px-4 py-3">
                          <Badge variant={tlpVariant(j.tlp)}>TLP:{j.tlp}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {icon}
                            <Badge variant={jb.variant} dot={jb.dot}>{j.status}</Badge>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center">
                        <p className="text-sm font-semibold text-foreground">No deliveries</p>
                        <p className="text-xs text-muted-foreground mt-1">Create a delivery to populate the queue.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Delivery" size="md">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Destination</label>
            <select
              value={newJob.destinationId}
              onChange={(e) => setNewJob((p) => ({ ...p, destinationId: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {connectors.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Payload</label>
              <select
                value={newJob.payload}
                onChange={(e) => setNewJob((p) => ({ ...p, payload: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="IOC bundle">IOC bundle</option>
                <option value="Campaign summary">Campaign summary</option>
                <option value="Actor brief">Actor brief</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">TLP</label>
              <select
                value={newJob.tlp}
                onChange={(e) => setNewJob((p) => ({ ...p, tlp: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="WHITE">WHITE</option>
                <option value="GREEN">GREEN</option>
                <option value="AMBER">AMBER</option>
                <option value="RED">RED</option>
              </select>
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
              onClick={handleCreateJob}
              className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Queue delivery
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

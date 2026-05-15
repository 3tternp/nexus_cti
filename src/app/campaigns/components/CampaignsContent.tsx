'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, Plus, Search, Target, Crosshair } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

type CampaignStatus = 'active' | 'monitoring' | 'closed';

interface Campaign {
  id: string;
  name: string;
  actor: string;
  status: CampaignStatus;
  startDate: string;
  lastActivity: string;
  targets: string[];
  ttps: string[];
  notes: string;
  tlp: 'WHITE' | 'GREEN' | 'AMBER' | 'RED';
}

const statusBadge = (s: CampaignStatus) => {
  if (s === 'active') return { variant: 'danger' as const, dot: true };
  if (s === 'monitoring') return { variant: 'warning' as const, dot: true };
  return { variant: 'default' as const, dot: true };
};

const tlpVariant = (tlp: Campaign['tlp']) => {
  if (tlp === 'WHITE') return 'tlp-white' as const;
  if (tlp === 'GREEN') return 'tlp-green' as const;
  if (tlp === 'AMBER') return 'tlp-amber' as const;
  return 'tlp-red' as const;
};

const initialCampaigns: Campaign[] = [
  {
    id: 'camp-night-market',
    name: 'Night Market',
    actor: 'Velvet Jackal',
    status: 'active',
    startDate: '2026-04-21',
    lastActivity: '2026-05-13',
    targets: ['Payment processors', 'Card vault services'],
    ttps: ['T1566.001 Spearphishing Attachment', 'T1059 PowerShell', 'T1486 Data Encrypted for Impact'],
    notes: 'Observed renewed access-broker activity and rapid ransomware staging following credential harvest.',
    tlp: 'AMBER',
  },
  {
    id: 'camp-sand-reef',
    name: 'Sand Reef',
    actor: 'Oxide Hydra',
    status: 'monitoring',
    startDate: '2026-03-08',
    lastActivity: '2026-05-02',
    targets: ['Telecom', 'Government portals'],
    ttps: ['T1190 Exploit Public-Facing Application', 'T1071.001 Web Protocols'],
    notes: 'Web-shell churn slowed. Maintain monitoring for beaconing infrastructure reuse.',
    tlp: 'GREEN',
  },
  {
    id: 'camp-ember-cart',
    name: 'Ember Cart',
    actor: 'Ember Fox',
    status: 'active',
    startDate: '2026-05-01',
    lastActivity: '2026-05-11',
    targets: ['Retail checkout', 'E-commerce plugins'],
    ttps: ['T1056 Input Capture', 'T1555 Credentials from Password Stores'],
    notes: 'Skimmer injection identified on third-party analytics tag chain.',
    tlp: 'WHITE',
  },
  {
    id: 'camp-signal-flare',
    name: 'Signal Flare',
    actor: 'Northern Wisp',
    status: 'closed',
    startDate: '2026-01-10',
    lastActivity: '2026-02-18',
    targets: ['Local gov', 'Education'],
    ttps: ['T1498 Network Denial of Service'],
    notes: 'Sporadic disruption campaign; no significant activity since February.',
    tlp: 'WHITE',
  },
];

export default function CampaignsContent() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | CampaignStatus>('all');
  const [selectedId, setSelectedId] = useState<string>(initialCampaigns[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState<{ name: string; actor: string; targets: string; tlp: Campaign['tlp']; notes: string }>({
    name: '',
    actor: '',
    targets: '',
    tlp: 'GREEN',
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.actor.toLowerCase().includes(q) ||
        c.targets.some((t) => t.toLowerCase().includes(q));
      const matchesStatus = status === 'all' || c.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [campaigns, query, status]);

  const selected = useMemo(() => campaigns.find((c) => c.id === selectedId) ?? filtered[0] ?? null, [campaigns, selectedId, filtered]);

  const handleCreate = () => {
    const name = newCampaign.name.trim();
    const actor = newCampaign.actor.trim();
    if (!name || !actor) return;

    const id = `camp-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now()}`;
    const now = new Date().toISOString().slice(0, 10);
    const created: Campaign = {
      id,
      name,
      actor,
      status: 'monitoring',
      startDate: now,
      lastActivity: now,
      targets: newCampaign.targets.split(',').map((s) => s.trim()).filter(Boolean),
      ttps: [],
      notes: newCampaign.notes.trim() || '—',
      tlp: newCampaign.tlp,
    };
    setCampaigns((prev) => [created, ...prev]);
    setSelectedId(id);
    setNewCampaign({ name: '', actor: '', targets: '', tlp: 'GREEN', notes: '' });
    setCreateOpen(false);
  };

  const setCampaignStatus = (id: string, s: CampaignStatus) => {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, status: s } : c)));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
            <p className="text-sm text-muted-foreground">Track ongoing operations, targets, and analyst notes</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> New campaign
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-3">
            <div className="card-elevated p-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search campaigns, actors, targets..."
                    className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="monitoring">Monitoring</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Campaigns</p>
                <span className="text-xs font-mono-data text-muted-foreground">{filtered.length}</span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((c) => {
                  const active = selected?.id === c.id;
                  const sb = statusBadge(c.status);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors ${active ? 'bg-primary/8' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{c.actor}</p>
                        </div>
                        <Badge variant={sb.variant} dot={sb.dot}>{c.status}</Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant={tlpVariant(c.tlp)}>TLP:{c.tlp}</Badge>
                        <span className="text-xs text-muted-foreground font-mono-data">{c.lastActivity}</span>
                      </div>
                    </button>
                  );
                })}
                {filtered.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-foreground">No matches</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different search term or status.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="card-elevated p-5">
              {!selected ? (
                <div className="py-12 text-center">
                  <Crosshair size={20} className="text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground">Select a campaign</p>
                  <p className="text-xs text-muted-foreground mt-1">Choose a campaign from the list to view details.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-foreground truncate">{selected.name}</p>
                      <p className="text-sm text-muted-foreground">{selected.actor}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={tlpVariant(selected.tlp)}>TLP:{selected.tlp}</Badge>
                      <Badge variant={statusBadge(selected.status).variant} dot>{selected.status}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Start</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">{selected.startDate}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Last Activity</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">{selected.lastActivity}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Target size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Targets</span>
                      </div>
                      <p className="mt-2 text-sm text-foreground">{selected.targets.slice(0, 2).join(', ') || '—'}</p>
                      {selected.targets.length > 2 && (
                        <p className="text-xs text-muted-foreground mt-1">+{selected.targets.length - 2} more</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Observed TTPs</p>
                    <div className="flex flex-wrap gap-2">
                      {selected.ttps.length ? selected.ttps.map((t) => (
                        <span key={`${selected.id}-${t}`} className="text-xs font-mono-data px-2 py-1 rounded bg-primary/8 border border-primary/15 text-foreground">
                          {t}
                        </span>
                      )) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Analyst Notes</p>
                    <p className="text-sm text-foreground leading-relaxed">{selected.notes}</p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCampaignStatus(selected.id, 'monitoring')}
                      className="px-3 py-2 rounded-md bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-colors"
                    >
                      Set monitoring
                    </button>
                    <button
                      type="button"
                      onClick={() => setCampaignStatus(selected.id, 'active')}
                      className="px-3 py-2 rounded-md bg-danger/15 text-danger text-sm font-semibold hover:bg-danger/20 transition-colors"
                    >
                      Mark active
                    </button>
                    <button
                      type="button"
                      onClick={() => setCampaignStatus(selected.id, 'closed')}
                      className="px-3 py-2 rounded-md bg-success/15 text-success text-sm font-semibold hover:bg-success/20 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Campaign" size="md">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Name</label>
            <input
              value={newCampaign.name}
              onChange={(e) => setNewCampaign((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Aurora Drift"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Actor</label>
              <input
                value={newCampaign.actor}
                onChange={(e) => setNewCampaign((p) => ({ ...p, actor: e.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g., Velvet Jackal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">TLP</label>
              <select
                value={newCampaign.tlp}
                onChange={(e) => setNewCampaign((p) => ({ ...p, tlp: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="WHITE">WHITE</option>
                <option value="GREEN">GREEN</option>
                <option value="AMBER">AMBER</option>
                <option value="RED">RED</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Targets (comma-separated)</label>
            <input
              value={newCampaign.targets}
              onChange={(e) => setNewCampaign((p) => ({ ...p, targets: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Telecom, Government"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Notes</label>
            <textarea
              value={newCampaign.notes}
              onChange={(e) => setNewCampaign((p) => ({ ...p, notes: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-24"
              placeholder="Analyst note..."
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
              Create
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

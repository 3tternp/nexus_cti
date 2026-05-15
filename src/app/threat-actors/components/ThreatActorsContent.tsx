'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Search, Shield, Target, Users } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

type ActorStatus = 'active' | 'dormant' | 'emerging';

interface ThreatActor {
  id: string;
  name: string;
  aliases: string[];
  region: string;
  motivation: string;
  sophistication: 'low' | 'medium' | 'high';
  status: ActorStatus;
  lastSeen: string;
  primaryTargets: string[];
  ttps: string[];
  description: string;
}

const statusBadgeVariant = (status: ActorStatus) => {
  if (status === 'active') return { variant: 'danger' as const, dot: true };
  if (status === 'emerging') return { variant: 'warning' as const, dot: true };
  return { variant: 'default' as const, dot: true };
};

const sophisticationBadgeVariant = (s: ThreatActor['sophistication']) => {
  if (s === 'high') return 'danger' as const;
  if (s === 'medium') return 'warning' as const;
  return 'default' as const;
};

const initialActors: ThreatActor[] = [
  {
    id: 'actor-velvet-jackal',
    name: 'Velvet Jackal',
    aliases: ['VJACKAL', 'SilentFur'],
    region: 'Eastern Europe',
    motivation: 'Financial',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-12',
    primaryTargets: ['Banking', 'FinTech', 'Payment Processors'],
    ttps: ['T1566.001 Spearphishing Attachment', 'T1059 PowerShell', 'T1041 Exfiltration Over C2 Channel'],
    description: 'High-tempo ransomware affiliate with mature initial access playbooks and rapid lateral movement.',
  },
  {
    id: 'actor-oxide-hydra',
    name: 'Oxide Hydra',
    aliases: ['OXHYDRA'],
    region: 'Middle East',
    motivation: 'Espionage',
    sophistication: 'high',
    status: 'active',
    lastSeen: '2026-05-09',
    primaryTargets: ['Energy', 'Telecom', 'Government'],
    ttps: ['T1190 Exploit Public-Facing Application', 'T1098 Account Manipulation', 'T1071.001 Web Protocols'],
    description: 'Persistent operator focused on long-term access and credential theft using web-shell ecosystems.',
  },
  {
    id: 'actor-ember-fox',
    name: 'Ember Fox',
    aliases: ['EMBERFOX', 'Foxglove'],
    region: 'APAC',
    motivation: 'Financial',
    sophistication: 'medium',
    status: 'emerging',
    lastSeen: '2026-04-29',
    primaryTargets: ['E-commerce', 'Retail'],
    ttps: ['T1056 Input Capture', 'T1555 Credentials from Password Stores', 'T1021.001 Remote Services'],
    description: 'Emerging fraud group specializing in credential harvesting and card skimming supply-chain attacks.',
  },
  {
    id: 'actor-northern-wisp',
    name: 'Northern Wisp',
    aliases: ['NWISP'],
    region: 'North America',
    motivation: 'Hacktivism',
    sophistication: 'low',
    status: 'dormant',
    lastSeen: '2026-02-18',
    primaryTargets: ['Local Government', 'Education'],
    ttps: ['T1498 Network Denial of Service', 'T1585.001 Social Media Accounts'],
    description: 'Opportunistic actor with sporadic disruption campaigns and limited tooling.',
  },
];

export default function ThreatActorsContent() {
  const [actors, setActors] = useState<ThreatActor[]>(initialActors);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(initialActors[0]?.id ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [newActor, setNewActor] = useState<{ name: string; region: string; motivation: string; description: string }>({
    name: '',
    region: '',
    motivation: '',
    description: '',
  });

  const regions = useMemo(() => {
    const unique = Array.from(new Set(actors.map((a) => a.region))).sort();
    return ['all', ...unique];
  }, [actors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return actors.filter((a) => {
      const matchesQuery =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.aliases.some((x) => x.toLowerCase().includes(q)) ||
        a.primaryTargets.some((x) => x.toLowerCase().includes(q));
      const matchesRegion = region === 'all' || a.region === region;
      return matchesQuery && matchesRegion;
    });
  }, [actors, query, region]);

  const selected = useMemo(() => actors.find((a) => a.id === selectedId) ?? filtered[0] ?? null, [actors, selectedId, filtered]);

  const handleCreate = () => {
    const name = newActor.name.trim();
    const region = newActor.region.trim();
    const motivation = newActor.motivation.trim();
    if (!name || !region || !motivation) return;

    const id = `actor-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now()}`;
    const created: ThreatActor = {
      id,
      name,
      aliases: [],
      region,
      motivation,
      sophistication: 'medium',
      status: 'emerging',
      lastSeen: new Date().toISOString().slice(0, 10),
      primaryTargets: [],
      ttps: [],
      description: newActor.description.trim() || '—',
    };
    setActors((prev) => [created, ...prev]);
    setSelectedId(id);
    setNewActor({ name: '', region: '', motivation: '', description: '' });
    setCreateOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Threat Actors</h1>
            <p className="text-sm text-muted-foreground">Track actors, aliases, targeting, and recent activity</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> New actor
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
                    placeholder="Search actors, aliases, targets..."
                    className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {regions.map((r) => (
                    <option key={`region-${r}`} value={r}>{r === 'all' ? 'All regions' : r}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actors</p>
                <span className="text-xs font-mono-data text-muted-foreground">{filtered.length}</span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((a) => {
                  const active = selected?.id === a.id;
                  const status = statusBadgeVariant(a.status);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedId(a.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors ${active ? 'bg-primary/8' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{a.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{a.region} · {a.motivation}</p>
                        </div>
                        <Badge variant={status.variant} dot={status.dot}>{a.status}</Badge>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.aliases.slice(0, 2).map((x) => (
                          <span key={`${a.id}-${x}`} className="text-2xs px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                            {x}
                          </span>
                        ))}
                        {a.aliases.length > 2 && (
                          <span className="text-2xs px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                            +{a.aliases.length - 2}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
                {filtered.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-foreground">No matches</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different search term or region filter.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="card-elevated p-5">
              {!selected ? (
                <div className="py-12 text-center">
                  <Users size={20} className="text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground">Select an actor</p>
                  <p className="text-xs text-muted-foreground mt-1">Choose a threat actor from the list to view details.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-foreground truncate">{selected.name}</p>
                      <p className="text-sm text-muted-foreground">{selected.region} · {selected.motivation}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={sophisticationBadgeVariant(selected.sophistication)}>{selected.sophistication}</Badge>
                      <Badge variant={statusBadgeVariant(selected.status).variant} dot>{selected.status}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Shield size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Last Seen</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">{selected.lastSeen}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Target size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Targets</span>
                      </div>
                      <p className="mt-2 text-sm text-foreground">{selected.primaryTargets.slice(0, 2).join(', ') || '—'}</p>
                      {selected.primaryTargets.length > 2 && (
                        <p className="text-xs text-muted-foreground mt-1">+{selected.primaryTargets.length - 2} more</p>
                      )}
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">Aliases</span>
                      </div>
                      <p className="mt-2 text-sm text-foreground">{selected.aliases.slice(0, 2).join(', ') || '—'}</p>
                      {selected.aliases.length > 2 && (
                        <p className="text-xs text-muted-foreground mt-1">+{selected.aliases.length - 2} more</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Summary</p>
                    <p className="text-sm text-foreground leading-relaxed">{selected.description}</p>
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Threat Actor" size="md">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Name</label>
            <input
              value={newActor.name}
              onChange={(e) => setNewActor((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Crimson Tide"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Region</label>
              <input
                value={newActor.region}
                onChange={(e) => setNewActor((p) => ({ ...p, region: e.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="e.g., LATAM"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Motivation</label>
              <input
                value={newActor.motivation}
                onChange={(e) => setNewActor((p) => ({ ...p, motivation: e.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Financial / Espionage / ..."
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              value={newActor.description}
              onChange={(e) => setNewActor((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-24"
              placeholder="Short analyst note..."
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

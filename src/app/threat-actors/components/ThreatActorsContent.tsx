'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Activity, Database, MapPin, Plus, Search, Shield, Target, Users } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { threatActors, type ActorStatus, type ThreatActor } from '@/lib/threatActors';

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

export default function ThreatActorsContent() {
  const searchParams = useSearchParams();
  const requestedActorId = searchParams.get('actor') ?? '';
  const [actors, setActors] = useState<ThreatActor[]>(threatActors);
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<string>('all');
  const [detailView, setDetailView] = useState<'targets' | 'iocs'>('targets');
  const [selectedId, setSelectedId] = useState<string>(
    requestedActorId || threatActors[0]?.id || ''
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [newActor, setNewActor] = useState<{
    name: string;
    region: string;
    motivation: string;
    description: string;
  }>({
    name: '',
    region: '',
    motivation: '',
    description: '',
  });

  useEffect(() => {
    if (requestedActorId && actors.some((actor) => actor.id === requestedActorId)) {
      setSelectedId(requestedActorId);
    }
  }, [actors, requestedActorId]);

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
        a.primaryTargets.some((x) => x.toLowerCase().includes(q)) ||
        a.ttps.some((x) => x.toLowerCase().includes(q));
      const matchesRegion = region === 'all' || a.region === region;
      return matchesQuery && matchesRegion;
    });
  }, [actors, query, region]);

  const selected = useMemo(
    () => actors.find((a) => a.id === selectedId) ?? filtered[0] ?? null,
    [actors, selectedId, filtered]
  );
  const activeCount = useMemo(
    () => actors.filter((actor) => actor.status === 'active').length,
    [actors]
  );
  const selectedTargets = selected?.targetProfiles ?? [];
  const selectedIocs = selected?.iocs ?? [];

  const selectActor = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('actor', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const handleCreate = () => {
    const name = newActor.name.trim();
    const region = newActor.region.trim();
    const motivation = newActor.motivation.trim();
    if (!name || !region || !motivation) return;

    const id = `actor-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now()}`;
    const created: ThreatActor = {
      id,
      name,
      aliases: [],
      region,
      origin: region,
      motivation,
      category: motivation.toLowerCase().includes('hacktiv')
        ? 'Hacktivist'
        : motivation.toLowerCase().includes('financial')
          ? 'eCrime'
          : 'Nation-State',
      sophistication: 'medium',
      status: 'emerging',
      lastSeen: new Date().toISOString().slice(0, 10),
      primaryTargets: [],
      targetProfiles: [],
      targetedRegions: [region],
      iocs: [],
      ttps: [],
      description: newActor.description.trim() || '-',
      iocCount: 0,
      activeCampaigns: 0,
      trend: 'stable',
    };
    setActors((prev) => [created, ...prev]);
    selectActor(id);
    setNewActor({ name: '', region: '', motivation: '', description: '' });
    setCreateOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Threat Actors</h1>
            <p className="text-sm text-muted-foreground">
              Track actors, aliases, targeting, and recent activity
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-md bg-muted/40 border border-border">
              <Activity size={14} className="text-danger" />
              <span className="text-xs font-semibold text-foreground">{activeCount} active</span>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <Plus size={16} /> New actor
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-3">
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
                    <option key={`region-${r}`} value={r}>
                      {r === 'all' ? 'All regions' : r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Actors
                </p>
                <span className="text-xs font-mono-data text-muted-foreground">
                  {filtered.length}
                </span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((a) => {
                  const active = selected?.id === a.id;
                  const status = statusBadgeVariant(a.status);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => selectActor(a.id)}
                      className={`w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors ${active ? 'bg-primary/8' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{a.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {a.region} - {a.motivation}
                          </p>
                        </div>
                        <Badge variant={status.variant} dot={status.dot}>
                          {a.status}
                        </Badge>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {a.aliases.slice(0, 2).map((x) => (
                          <span
                            key={`${a.id}-${x}`}
                            className="text-2xs px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border"
                          >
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
                    <p className="text-xs text-muted-foreground mt-1">
                      Try a different search term or region filter.
                    </p>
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
                  <p className="text-xs text-muted-foreground mt-1">
                    Choose a threat actor from the list to view details.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-foreground truncate">{selected.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {selected.region} - {selected.motivation}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={sophisticationBadgeVariant(selected.sophistication)}>
                        {selected.sophistication}
                      </Badge>
                      <Badge variant={statusBadgeVariant(selected.status).variant} dot>
                        {selected.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Shield size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Last Seen
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">
                        {selected.lastSeen}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailView('targets')}
                      className={`p-4 rounded-lg border text-left transition-colors ${
                        detailView === 'targets'
                          ? 'bg-primary/8 border-primary/30'
                          : 'bg-muted/30 border-border hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Target size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Targets
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-foreground">
                        {selected.primaryTargets.slice(0, 2).join(', ') || '-'}
                      </p>
                      {selected.primaryTargets.length > 2 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          +{selected.primaryTargets.length - 2} more
                        </p>
                      )}
                    </button>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Aliases
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-foreground">
                        {selected.aliases.slice(0, 2).join(', ') || '-'}
                      </p>
                      {selected.aliases.length > 2 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          +{selected.aliases.length - 2} more
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailView('iocs')}
                      className={`p-4 rounded-lg border text-left transition-colors ${
                        detailView === 'iocs'
                          ? 'bg-primary/8 border-primary/30'
                          : 'bg-muted/30 border-border hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Database size={14} />
                        <span className="text-xs font-semibold uppercase tracking-wide">IOCs</span>
                      </div>
                      <p className="mt-2 text-sm font-mono-data text-foreground">
                        {selected.iocCount.toLocaleString()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {selected.activeCampaigns} active campaign
                        {selected.activeCampaigns !== 1 ? 's' : ''}
                      </p>
                    </button>
                  </div>

                  {detailView === 'targets' ? (
                    <div className="rounded-lg border border-border bg-muted/20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Target size={14} className="text-primary" />
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Target Sectors and Regions
                          </p>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin size={13} />
                          {selected.targetedRegions.join(', ') || '-'}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
                        {selectedTargets.map((target) => (
                          <div key={`${selected.id}-${target.sector}`} className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-foreground">
                                  {target.sector}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {target.regions.join(', ')}
                                </p>
                              </div>
                              <Badge
                                variant={
                                  target.exposure === 'High'
                                    ? 'danger'
                                    : target.exposure === 'Medium'
                                      ? 'warning'
                                      : 'default'
                                }
                              >
                                {target.exposure}
                              </Badge>
                            </div>
                            <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${target.priority}%` }}
                              />
                            </div>
                            <p className="text-2xs text-muted-foreground mt-1">
                              Priority score {target.priority}
                            </p>
                          </div>
                        ))}
                        {selectedTargets.length === 0 && (
                          <div className="p-4 text-xs text-muted-foreground">
                            No target profiles recorded.
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-border bg-muted/20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Database size={14} className="text-primary" />
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Related IOCs
                          </p>
                        </div>
                        <span className="text-xs font-mono-data text-muted-foreground">
                          {selectedIocs.length} shown of {selected.iocCount.toLocaleString()}
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-muted/30 text-xs text-muted-foreground uppercase tracking-wide">
                            <tr>
                              <th className="text-left font-semibold px-4 py-2">Type</th>
                              <th className="text-left font-semibold px-4 py-2">Value</th>
                              <th className="text-left font-semibold px-4 py-2">Campaign</th>
                              <th className="text-left font-semibold px-4 py-2">Confidence</th>
                              <th className="text-left font-semibold px-4 py-2">Last Seen</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {selectedIocs.map((ioc) => (
                              <tr key={ioc.id}>
                                <td className="px-4 py-3">
                                  <Badge variant="info">{ioc.type}</Badge>
                                </td>
                                <td className="px-4 py-3 font-mono-data text-xs text-foreground break-all">
                                  {ioc.value}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">{ioc.campaign}</td>
                                <td className="px-4 py-3 font-mono-data text-foreground">
                                  {ioc.confidence}%
                                </td>
                                <td className="px-4 py-3 font-mono-data text-muted-foreground">
                                  {ioc.lastSeen}
                                </td>
                              </tr>
                            ))}
                            {selectedIocs.length === 0 && (
                              <tr>
                                <td
                                  colSpan={5}
                                  className="px-4 py-8 text-center text-xs text-muted-foreground"
                                >
                                  No related IOCs recorded.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      Summary
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      {selected.description}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      Observed TTPs
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selected.ttps.length ? (
                        selected.ttps.map((t) => (
                          <span
                            key={`${selected.id}-${t}`}
                            className="text-xs font-mono-data px-2 py-1 rounded bg-primary/8 border border-primary/15 text-foreground"
                          >
                            {t}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Threat Actor"
        size="md"
      >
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

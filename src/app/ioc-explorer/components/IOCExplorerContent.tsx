'use client';

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import IOCExplorerHeader from './IOCExplorerHeader';
import IOCFiltersBar from './IOCFiltersBar';
import IOCTable from './IOCTable';
import IOCDetailPanel from './IOCDetailPanel';
import IOCBulkActionBar from './IOCBulkActionBar';
import Modal from '@/components/ui/Modal';
import { iocData, IOCRecord, IOC_TYPES, TLP_LEVELS } from './iocMockData';

export interface IOCFilters {
  search: string;
  types: string[];
  tlp: string[];
  decayState: string[];
  confidenceMin: number;
  feedSource: string[];
  attackTechnique: string;
  dateRange: string;
}

const defaultFilters: IOCFilters = {
  search: '',
  types: [],
  tlp: [],
  decayState: [],
  confidenceMin: 0,
  feedSource: [],
  attackTechnique: '',
  dateRange: 'all',
};

export default function IOCExplorerContent() {
  const searchParams = useSearchParams();
  const [iocs, setIocs] = useState<IOCRecord[]>(iocData);
  const [filters, setFilters] = useState<IOCFilters>(() => ({
    ...defaultFilters,
    search: searchParams.get('search') ?? '',
    types: searchParams.get('types')?.split(',').filter(Boolean) ?? [],
    decayState: searchParams.get('decayState')?.split(',').filter(Boolean) ?? [],
    confidenceMin: Number(searchParams.get('confidenceMin') ?? 0),
    feedSource: searchParams.get('feedSource')?.split(',').filter(Boolean) ?? [],
    attackTechnique: searchParams.get('attackTechnique') ?? '',
    dateRange: searchParams.get('dateRange') ?? 'all',
  }));
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [selectedIOC, setSelectedIOC] = useState<IOCRecord | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newIOC, setNewIOC] = useState({
    value: '',
    type: 'IPv4' as IOCRecord['type'],
    confidence: 75,
    tlp: 'AMBER' as IOCRecord['tlp'],
    feedSource: 'Manual Entry',
    actor: 'Unknown',
    tags: '',
    description: '',
  });
  const [sortCol, setSortCol] = useState<keyof IOCRecord>('lastSeen');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);

  const filtered = useMemo(() => {
    return iocs.filter((ioc) => {
      if (
        filters.search &&
        !ioc.value.toLowerCase().includes(filters.search.toLowerCase()) &&
        !ioc.actor.toLowerCase().includes(filters.search.toLowerCase()) &&
        !ioc.tags.some((tag) => tag.toLowerCase().includes(filters.search.toLowerCase()))
      )
        return false;
      if (filters.types.length && !filters.types.includes(ioc.type)) return false;
      if (filters.tlp.length && !filters.tlp.includes(ioc.tlp)) return false;
      if (filters.decayState.length && !filters.decayState.includes(ioc.decayState)) return false;
      if (ioc.confidence < filters.confidenceMin) return false;
      if (filters.feedSource.length && !filters.feedSource.includes(ioc.feedSource)) return false;
      if (filters.attackTechnique && !ioc.attackTechnique.includes(filters.attackTechnique))
        return false;
      return true;
    });
  }, [filters, iocs]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sortCol, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const paginated = sorted.slice((page - 1) * perPage, page * perPage);

  const handleSort = (col: keyof IOCRecord) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('desc');
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedRows(new Set(paginated.map((r) => r.id)));
    else setSelectedRows(new Set());
  };

  const handleClearSelection = () => setSelectedRows(new Set());

  const handleRefresh = () => {
    setIocs((prev) =>
      prev.map((ioc) => ({
        ...ioc,
        lastSeen: ioc.decayState === 'ACTIVE' ? new Date().toISOString() : ioc.lastSeen,
      }))
    );
  };

  const handleExport = () => {
    const bundle = {
      type: 'bundle',
      spec_version: '2.1',
      id: `bundle--nexus-${Date.now()}`,
      objects: filtered.map((ioc) => ({
        type: 'indicator',
        id: `indicator--${ioc.id}`,
        name: ioc.value,
        pattern_type: 'stix',
        labels: ioc.tags,
        confidence: ioc.confidence,
      })),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nexus-ioc-stix-bundle.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddIOC = () => {
    const value = newIOC.value.trim();
    if (!value) return;
    const now = new Date().toISOString();
    const created: IOCRecord = {
      id: `ioc-manual-${Date.now()}`,
      value,
      type: newIOC.type,
      confidence: newIOC.confidence,
      tlp: newIOC.tlp,
      decayState: 'ACTIVE',
      feedSource: newIOC.feedSource.trim() || 'Manual Entry',
      firstSeen: now,
      lastSeen: now,
      actor: newIOC.actor.trim() || 'Unknown',
      attackTechnique: 'T1110 — Manual analyst enrichment',
      tags: newIOC.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      description: newIOC.description.trim() || 'Manually added IOC pending analyst enrichment.',
      relatedIOCs: [],
      country: '—',
      asn: '—',
      detectionRatio: '—',
      whoisRegistrar: '—',
      sslFingerprint: '—',
      killChainPhase: 'Unknown',
    };
    setIocs((prev) => [created, ...prev]);
    setSelectedIOC(created);
    setAddOpen(false);
    setNewIOC({
      value: '',
      type: 'IPv4',
      confidence: 75,
      tlp: 'AMBER',
      feedSource: 'Manual Entry',
      actor: 'Unknown',
      tags: '',
      description: '',
    });
  };

  const handleSelectRelated = (id: string) => {
    const related = iocs.find((ioc) => ioc.id === id);
    if (related) setSelectedIOC(related);
  };

  const handleFilterTag = (tag: string) => {
    setFilters((prev) => ({ ...prev, search: tag }));
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-4">
        <IOCExplorerHeader
          totalCount={filtered.length}
          onRefresh={handleRefresh}
          onExport={handleExport}
          onAdd={() => setAddOpen(true)}
        />
        <IOCFiltersBar filters={filters} onChange={setFilters} />

        <div className="flex gap-4 items-start">
          <div className="flex-1 min-w-0 space-y-0">
            {selectedRows.size > 0 && (
              <IOCBulkActionBar
                count={selectedRows.size}
                onClear={handleClearSelection}
                selectedIds={Array.from(selectedRows)}
              />
            )}
            <IOCTable
              rows={paginated}
              allSelected={paginated.length > 0 && paginated.every((r) => selectedRows.has(r.id))}
              selectedRows={selectedRows}
              onSelectRow={handleSelectRow}
              onSelectAll={handleSelectAll}
              onRowClick={setSelectedIOC}
              selectedId={selectedIOC?.id ?? null}
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={handleSort}
              page={page}
              perPage={perPage}
              totalPages={totalPages}
              totalCount={filtered.length}
              onPageChange={setPage}
              onPerPageChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
            />
          </div>

          {selectedIOC && (
            <div className="w-[380px] flex-shrink-0">
              <IOCDetailPanel
                ioc={selectedIOC}
                allIOCs={iocs}
                onClose={() => setSelectedIOC(null)}
                onSelectRelated={handleSelectRelated}
                onFilterTag={handleFilterTag}
              />
            </div>
          )}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add IOC" size="md">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Indicator value
            </label>
            <input
              value={newIOC.value}
              onChange={(event) => setNewIOC((prev) => ({ ...prev, value: event.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="IP, domain, URL, hash, CVE..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Type</label>
              <select
                value={newIOC.type}
                onChange={(event) =>
                  setNewIOC((prev) => ({ ...prev, type: event.target.value as IOCRecord['type'] }))
                }
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {IOC_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">TLP</label>
              <select
                value={newIOC.tlp}
                onChange={(event) =>
                  setNewIOC((prev) => ({ ...prev, tlp: event.target.value as IOCRecord['tlp'] }))
                }
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {TLP_LEVELS.map((tlp) => (
                  <option key={tlp} value={tlp}>
                    {tlp}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Confidence</label>
              <input
                type="number"
                min={0}
                max={100}
                value={newIOC.confidence}
                onChange={(event) =>
                  setNewIOC((prev) => ({ ...prev, confidence: Number(event.target.value) }))
                }
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Actor</label>
              <input
                value={newIOC.actor}
                onChange={(event) => setNewIOC((prev) => ({ ...prev, actor: event.target.value }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Tags</label>
            <input
              value={newIOC.tags}
              onChange={(event) => setNewIOC((prev) => ({ ...prev, tags: event.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="comma-separated tags"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea
              value={newIOC.description}
              onChange={(event) =>
                setNewIOC((prev) => ({ ...prev, description: event.target.value }))
              }
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-24"
              placeholder="Analyst context..."
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-3 py-2 rounded-md bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddIOC}
              className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              Add IOC
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

'use client';

import React, { useState, useMemo } from 'react';
import IOCExplorerHeader from './IOCExplorerHeader';
import IOCFiltersBar from './IOCFiltersBar';
import IOCTable from './IOCTable';
import IOCDetailPanel from './IOCDetailPanel';
import IOCBulkActionBar from './IOCBulkActionBar';
import { iocData, IOCRecord } from './iocMockData';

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
  const [filters, setFilters] = useState<IOCFilters>(defaultFilters);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [selectedIOC, setSelectedIOC] = useState<IOCRecord | null>(null);
  const [sortCol, setSortCol] = useState<keyof IOCRecord>('lastSeen');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);

  const filtered = useMemo(() => {
    return iocData.filter((ioc) => {
      if (filters.search && !ioc.value.toLowerCase().includes(filters.search.toLowerCase()) && !ioc.actor.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.types.length && !filters.types.includes(ioc.type)) return false;
      if (filters.tlp.length && !filters.tlp.includes(ioc.tlp)) return false;
      if (filters.decayState.length && !filters.decayState.includes(ioc.decayState)) return false;
      if (ioc.confidence < filters.confidenceMin) return false;
      if (filters.feedSource.length && !filters.feedSource.includes(ioc.feedSource)) return false;
      if (filters.attackTechnique && !ioc.attackTechnique.includes(filters.attackTechnique)) return false;
      return true;
    });
  }, [filters]);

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
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('desc'); }
  };

  const handleSelectRow = (id: string) => {
    setSelectedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedRows(new Set(paginated.map(r => r.id)));
    else setSelectedRows(new Set());
  };

  const handleClearSelection = () => setSelectedRows(new Set());

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-4">
        <IOCExplorerHeader totalCount={filtered.length} />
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
              allSelected={paginated.length > 0 && paginated.every(r => selectedRows.has(r.id))}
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
              onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
            />
          </div>

          {selectedIOC && (
            <div className="w-[380px] flex-shrink-0">
              <IOCDetailPanel ioc={selectedIOC} onClose={() => setSelectedIOC(null)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
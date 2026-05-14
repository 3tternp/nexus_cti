'use client';

import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown, Eye, Edit2, Trash2, Share2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { IOCRecord, TLPLevel, DecayState } from './iocMockData';
import Icon from '@/components/ui/AppIcon';


interface IOCTableProps {
  rows: IOCRecord[];
  allSelected: boolean;
  selectedRows: Set<string>;
  onSelectRow: (id: string) => void;
  onSelectAll: (checked: boolean) => void;
  onRowClick: (ioc: IOCRecord) => void;
  selectedId: string | null;
  sortCol: keyof IOCRecord;
  sortDir: 'asc' | 'desc';
  onSort: (col: keyof IOCRecord) => void;
  page: number;
  perPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (p: number) => void;
  onPerPageChange: (v: number) => void;
}

const tlpBadgeVariant = (tlp: TLPLevel) => {
  const map: Record<TLPLevel, 'tlp-white' | 'tlp-green' | 'tlp-amber' | 'tlp-red'> = {
    WHITE: 'tlp-white', GREEN: 'tlp-green', AMBER: 'tlp-amber', RED: 'tlp-red',
  };
  return map[tlp];
};

const decayBadgeVariant = (state: DecayState) => {
  const map: Record<DecayState, 'active' | 'aging' | 'expired' | 'archived'> = {
    ACTIVE: 'active', AGING: 'aging', EXPIRED: 'expired', ARCHIVED: 'archived',
  };
  return map[state];
};

function ConfidenceBar({ value }: { value: number }) {
  const color = value >= 80 ? 'bg-danger' : value >= 60 ? 'bg-warning' : 'bg-muted-foreground';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 confidence-bar">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
      </div>
      <span className={`text-xs font-semibold font-mono-data ${value >= 80 ? 'text-danger' : value >= 60 ? 'text-warning' : 'text-muted-foreground'}`}>
        {value}
      </span>
    </div>
  );
}

function SortIcon({ col, sortCol, sortDir }: { col: string; sortCol: string; sortDir: 'asc' | 'desc' }) {
  if (col !== sortCol) return <ChevronsUpDown size={11} className="text-muted-foreground/40" />;
  return sortDir === 'asc' ? <ChevronUp size={11} className="text-primary" /> : <ChevronDown size={11} className="text-primary" />;
}

const iocTypeIcon: Record<string, string> = {
  IPv4: '🌐', IPv6: '🌐', Domain: '🔗', URL: '🔗', MD5: '#', SHA256: '#', SHA1: '#',
  Email: '✉', CVE: '⚠', YARA: '🔎', JA3: '🔑',
};

const columns: { key: keyof IOCRecord; label: string; sortable: boolean; width: string }[] = [
  { key: 'value', label: 'IOC Value', sortable: true, width: 'min-w-[200px] max-w-[260px]' },
  { key: 'type', label: 'Type', sortable: true, width: 'w-20' },
  { key: 'confidence', label: 'Confidence', sortable: true, width: 'w-32' },
  { key: 'tlp', label: 'TLP', sortable: true, width: 'w-24' },
  { key: 'decayState', label: 'Decay State', sortable: true, width: 'w-28' },
  { key: 'feedSource', label: 'Source Feed', sortable: true, width: 'w-36' },
  { key: 'firstSeen', label: 'First Seen', sortable: true, width: 'w-28' },
  { key: 'lastSeen', label: 'Last Seen', sortable: true, width: 'w-28' },
  { key: 'actor', label: 'Actor', sortable: true, width: 'w-36' },
  { key: 'attackTechnique', label: 'ATT&CK', sortable: false, width: 'w-40' },
];

function formatDate(iso: string) {
  if (!iso || iso === '—') return '—';
  return iso.slice(0, 10);
}

function truncateValue(value: string, type: string) {
  if (type === 'SHA256' && value.length > 24) return value.slice(0, 24) + '…';
  if (type === 'YARA' && value.length > 32) return value.slice(0, 32) + '…';
  if (value.length > 40) return value.slice(0, 40) + '…';
  return value;
}

export default function IOCTable({
  rows, allSelected, selectedRows, onSelectRow, onSelectAll,
  onRowClick, selectedId, sortCol, sortDir, onSort,
  page, perPage, totalPages, totalCount, onPageChange, onPerPageChange,
}: IOCTableProps) {
  const pageNumbers = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1);

  if (rows.length === 0) {
    return (
      <div className="card-elevated flex flex-col items-center justify-center py-20 fade-in">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <Eye size={22} className="text-muted-foreground" />
        </div>
        <h3 className="text-sm font-semibold text-foreground mb-1">No IOCs match your filters</h3>
        <p className="text-xs text-muted-foreground text-center max-w-xs">
          Adjust your search query or filter criteria to find indicators in the current workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="card-elevated overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table" aria-label="IOC Explorer table">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-border bg-input text-primary focus:ring-ring"
                  aria-label="Select all rows"
                />
              </th>
              {columns.map((col) => (
                <th
                  key={`th-${col.key}`}
                  className={`px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap ${col.width}`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                    >
                      {col.label}
                      <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const isSelected = selectedRows.has(row.id);
              const isActive = selectedId === row.id;
              return (
                <tr
                  key={row.id}
                  onClick={() => onRowClick(row)}
                  className={`border-b border-border/50 cursor-pointer transition-colors group ${
                    isActive
                      ? 'bg-primary/8 border-l-2 border-l-primary'
                      : isSelected
                      ? 'bg-primary/5'
                      : i % 2 === 0
                      ? 'hover:bg-muted/40' :'bg-muted/15 hover:bg-muted/40'
                  }`}
                >
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectRow(row.id)}
                      className="w-3.5 h-3.5 rounded border-border bg-input text-primary focus:ring-ring"
                      aria-label={`Select IOC ${row.value}`}
                    />
                  </td>

                  {/* IOC Value */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{iocTypeIcon[row.type] ?? '•'}</span>
                      <span
                        className="ioc-value text-foreground font-medium"
                        title={row.value}
                      >
                        {truncateValue(row.value, row.type)}
                      </span>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-4 py-3">
                    <span className="text-xs font-semibold font-mono-data text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
                      {row.type}
                    </span>
                  </td>

                  {/* Confidence */}
                  <td className="px-4 py-3">
                    <ConfidenceBar value={row.confidence} />
                  </td>

                  {/* TLP */}
                  <td className="px-4 py-3">
                    <Badge variant={tlpBadgeVariant(row.tlp)}>TLP:{row.tlp}</Badge>
                  </td>

                  {/* Decay State */}
                  <td className="px-4 py-3">
                    <Badge variant={decayBadgeVariant(row.decayState)} dot>{row.decayState}</Badge>
                  </td>

                  {/* Source Feed */}
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted-foreground truncate block max-w-[140px]">{row.feedSource}</span>
                  </td>

                  {/* First Seen */}
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono-data text-muted-foreground">{formatDate(row.firstSeen)}</span>
                  </td>

                  {/* Last Seen */}
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono-data text-muted-foreground">{formatDate(row.lastSeen)}</span>
                  </td>

                  {/* Actor */}
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${row.actor === 'Unknown' ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {row.actor}
                    </span>
                  </td>

                  {/* ATT&CK */}
                  <td className="px-4 py-3">
                    <span className="text-2xs font-mono-data text-muted-foreground truncate block max-w-[160px]">
                      {row.attackTechnique.split(' — ')[0]}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {[
                        { id: `act-view-${row.id}`, icon: Eye, label: 'View details', onClick: () => onRowClick(row) },
                        { id: `act-edit-${row.id}`, icon: Edit2, label: 'Edit IOC', onClick: () => {} },
                        { id: `act-share-${row.id}`, icon: Share2, label: 'Export / Share', onClick: () => {} },
                        { id: `act-del-${row.id}`, icon: Trash2, label: 'Delete IOC — this cannot be undone', onClick: () => {}, danger: true },
                      ].map((action) => {
                        const Icon = action.icon;
                        return (
                          <div key={action.id} className="relative group/tooltip">
                            <button
                              type="button"
                              onClick={action.onClick}
                              className={`w-6 h-6 flex items-center justify-center rounded transition-colors ${
                                action.danger
                                  ? 'text-muted-foreground hover:text-danger hover:bg-danger/10'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                              }`}
                              aria-label={action.label}
                            >
                              <Icon size={12} />
                            </button>
                            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-card border border-border rounded text-2xs text-foreground whitespace-nowrap opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                              {action.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Rows per page:</span>
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
            className="px-2 py-1 bg-input border border-border rounded text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={`pp-${n}`} value={n}>{n}</option>
            ))}
          </select>
          <span className="ml-2">
            {((page - 1) * perPage) + 1}–{Math.min(page * perPage, totalCount)} of <span className="font-semibold text-foreground font-mono-data">{totalCount.toLocaleString()}</span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={page === 1}
            className="px-2 py-1 text-xs rounded border border-border bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            «
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="px-2 py-1 text-xs rounded border border-border bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            ‹
          </button>
          {pageNumbers.map((n) => (
            <button
              key={`page-${n}`}
              type="button"
              onClick={() => onPageChange(n)}
              className={`w-7 h-7 text-xs rounded border transition-all ${
                n === page
                  ? 'bg-primary text-primary-foreground border-primary font-semibold'
                  : 'border-border bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40'
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="px-2 py-1 text-xs rounded border border-border bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            ›
          </button>
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={page === totalPages}
            className="px-2 py-1 text-xs rounded border border-border bg-muted text-muted-foreground hover:text-foreground hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            »
          </button>
        </div>
      </div>
    </div>
  );
}
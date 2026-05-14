'use client';

import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { IOCFilters } from './IOCExplorerContent';
import { IOC_TYPES, TLP_LEVELS, DECAY_STATES, FEED_SOURCES } from './iocMockData';

interface IOCFiltersBarProps {
  filters: IOCFilters;
  onChange: (f: IOCFilters) => void;
}

function MultiSelectChip({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs transition-all ${
          selected.length > 0
            ? 'bg-primary/10 border-primary/40 text-primary' :'bg-muted border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
        }`}
      >
        <span>{label}</span>
        {selected.length > 0 && (
          <span className="bg-primary text-primary-foreground rounded-full w-4 h-4 flex items-center justify-center text-2xs font-bold">
            {selected.length}
          </span>
        )}
        <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 card-elevated shadow-xl min-w-[160px] py-1 fade-in">
          {options.map((opt) => (
            <button
              key={`opt-${label}-${opt}`}
              type="button"
              onClick={() => onToggle(opt)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs text-left transition-colors ${
                selected.includes(opt) ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <span className={`w-3 h-3 rounded border flex-shrink-0 flex items-center justify-center ${selected.includes(opt) ? 'bg-primary border-primary' : 'border-border'}`}>
                {selected.includes(opt) && <span className="text-primary-foreground text-2xs">✓</span>}
              </span>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function IOCFiltersBar({ filters, onChange }: IOCFiltersBarProps) {
  const toggleFilter = (key: keyof IOCFilters, value: string) => {
    const current = filters[key] as string[];
    const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const hasActiveFilters = filters.types.length > 0 || filters.tlp.length > 0 || filters.decayState.length > 0 || filters.feedSource.length > 0 || filters.confidenceMin > 0 || filters.attackTechnique || filters.search;

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search IOC value, actor, tag… (Cmd+K)"
          className="w-full pl-10 pr-4 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, search: '' })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Filter chips row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-1">
          <SlidersHorizontal size={13} />
          <span>Filters:</span>
        </div>

        <MultiSelectChip
          label="IOC Type"
          options={IOC_TYPES}
          selected={filters.types}
          onToggle={(v) => toggleFilter('types', v)}
        />
        <MultiSelectChip
          label="TLP"
          options={TLP_LEVELS}
          selected={filters.tlp}
          onToggle={(v) => toggleFilter('tlp', v)}
        />
        <MultiSelectChip
          label="Decay State"
          options={DECAY_STATES}
          selected={filters.decayState}
          onToggle={(v) => toggleFilter('decayState', v)}
        />
        <MultiSelectChip
          label="Feed Source"
          options={FEED_SOURCES}
          selected={filters.feedSource}
          onToggle={(v) => toggleFilter('feedSource', v)}
        />

        {/* Confidence slider */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted border border-border">
          <span className="text-xs text-muted-foreground">Min Conf:</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={filters.confidenceMin}
            onChange={(e) => onChange({ ...filters, confidenceMin: Number(e.target.value) })}
            className="w-20 accent-primary"
          />
          <span className="text-xs font-semibold font-mono-data text-primary w-8">{filters.confidenceMin}</span>
        </div>

        {/* ATT&CK filter */}
        <div className="relative">
          <input
            type="text"
            value={filters.attackTechnique}
            onChange={(e) => onChange({ ...filters, attackTechnique: e.target.value })}
            placeholder="ATT&CK (e.g. T1566)"
            className={`px-3 py-2 rounded-md border text-xs bg-muted transition-all focus:outline-none focus:ring-1 focus:ring-ring ${
              filters.attackTechnique ? 'border-primary/40 text-primary' : 'border-border text-muted-foreground'
            }`}
          />
        </div>

        {/* Date range */}
        <select
          value={filters.dateRange}
          onChange={(e) => onChange({ ...filters, dateRange: e.target.value })}
          className="px-3 py-2 rounded-md border border-border bg-muted text-xs text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">All Time</option>
          <option value="24h">Last 24h</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>

        {/* Clear all */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange({ search: '', types: [], tlp: [], decayState: [], confidenceMin: 0, feedSource: [], attackTechnique: '', dateRange: 'all' })}
            className="flex items-center gap-1 text-xs text-danger hover:text-danger/80 transition-colors ml-1"
          >
            <X size={11} />
            Clear all
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {(filters.types.length > 0 || filters.tlp.length > 0 || filters.decayState.length > 0 || filters.feedSource.length > 0) && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {[...filters.types.map(v => ({ id: `pill-type-${v}`, label: v, key: 'types' as keyof IOCFilters })),
            ...filters.tlp.map(v => ({ id: `pill-tlp-${v}`, label: `TLP:${v}`, key: 'tlp' as keyof IOCFilters })),
            ...filters.decayState.map(v => ({ id: `pill-decay-${v}`, label: v, key: 'decayState' as keyof IOCFilters })),
            ...filters.feedSource.map(v => ({ id: `pill-feed-${v}`, label: v, key: 'feedSource' as keyof IOCFilters })),
          ].map((pill) => (
            <span key={pill.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-2xs text-primary">
              {pill.label}
              <button
                type="button"
                onClick={() => toggleFilter(pill.key, pill.label.replace('TLP:', ''))}
                className="hover:text-danger transition-colors"
                aria-label={`Remove filter ${pill.label}`}
              >
                <X size={9} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
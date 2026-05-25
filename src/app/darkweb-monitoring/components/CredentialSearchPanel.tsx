'use client';

import React, { useState } from 'react';
import { Search, Filter, Download, RefreshCw } from 'lucide-react';
import type { LeakedCredential } from '@/lib/darkweb/types';
import { mockIntelSources } from '@/lib/darkweb/mockData';
import LeakedCredentialsTable from './LeakedCredentialsTable';

export default function CredentialSearchPanel() {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<'domain' | 'username' | 'email'>('domain');
  const [selectedSources, setSelectedSources] = useState<string[]>(
    mockIntelSources.filter((s) => s.enabled).map((s) => s.id),
  );
  const [results, setResults] = useState<LeakedCredential[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/darkweb-monitoring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'search', query, searchType, sources: selectedSources }),
      });
      const data = await res.json();
      setResults(data.results ?? []);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }

  function toggleSource(id: string) {
    setSelectedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }

  const enabledSources = mockIntelSources.filter((s) => s.enabled);

  return (
    <div className="space-y-4">
      {/* Search form */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Search size={15} className="text-primary" />
          Search Leaked Credentials
        </h2>
        <form onSubmit={handleSearch} className="space-y-3">
          {/* Type selector */}
          <div className="flex gap-2">
            {(['domain', 'username', 'email'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSearchType(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  searchType === t
                    ? 'bg-primary/20 text-primary border border-primary/40'
                    : 'bg-muted text-muted-foreground border border-border hover:text-foreground'
                }`}
              >
                {t === 'domain' ? 'Domain' : t === 'username' ? 'Username' : 'Email'}
              </button>
            ))}
          </div>

          {/* Input + search */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  searchType === 'domain'
                    ? 'e.g. acmecorp.io'
                    : searchType === 'username'
                      ? 'e.g. jsmith'
                      : 'e.g. john@acmecorp.io'
                }
                className="w-full bg-background border border-border rounded-md pl-8 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/20"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowSources(!showSources)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-all ${
                showSources
                  ? 'bg-primary/10 text-primary border-primary/40'
                  : 'bg-muted text-muted-foreground border-border hover:text-foreground'
              }`}
            >
              <Filter size={13} />
              Sources ({selectedSources.length})
            </button>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-background rounded-md text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
              {loading ? 'Searching…' : 'Search'}
            </button>
          </div>

          {/* Source filter dropdown */}
          {showSources && (
            <div className="border border-border rounded-md p-3 bg-background">
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                Intel Sources
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {enabledSources.map((src) => (
                  <label
                    key={src.id}
                    className={`flex items-center gap-2 p-2 rounded cursor-pointer border transition-all ${
                      selectedSources.includes(src.id)
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-muted/30 hover:bg-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedSources.includes(src.id)}
                      onChange={() => toggleSource(src.id)}
                      className="accent-primary w-3 h-3"
                    />
                    <span className="text-xs text-foreground truncate">{src.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Results */}
      {searched && (
        <div className="bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <span className="text-sm font-semibold text-foreground">Search Results</span>
              <span className="ml-2 text-xs text-muted-foreground">
                {results.length} record{results.length !== 1 ? 's' : ''} found for{' '}
                <span className="text-primary font-mono">{query}</span>
              </span>
            </div>
            {results.length > 0 && (
              <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <Download size={13} />
                Export CSV
              </button>
            )}
          </div>
          {results.length === 0 ? (
            <div className="py-12 text-center">
              <Search size={28} className="text-muted-foreground mx-auto mb-2 opacity-40" />
              <p className="text-sm text-muted-foreground">No leaked credentials found for this query.</p>
              <p className="text-xs text-muted-foreground mt-1">Try a different domain, username, or email.</p>
            </div>
          ) : (
            <LeakedCredentialsTable credentials={results} />
          )}
        </div>
      )}
    </div>
  );
}

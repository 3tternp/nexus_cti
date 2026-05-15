'use client';

import React, { useMemo, useState } from 'react';
import { FileText, Plus, Search, Download, Eye } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

type ReportType = 'weekly' | 'incident' | 'threat-actor' | 'campaign';

interface Report {
  id: string;
  title: string;
  type: ReportType;
  tlp: 'WHITE' | 'GREEN' | 'AMBER' | 'RED';
  createdAt: string;
  author: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

const tlpVariant = (tlp: Report['tlp']) => {
  if (tlp === 'WHITE') return 'tlp-white' as const;
  if (tlp === 'GREEN') return 'tlp-green' as const;
  if (tlp === 'AMBER') return 'tlp-amber' as const;
  return 'tlp-red' as const;
};

const typeLabel: Record<ReportType, string> = {
  weekly: 'Weekly Brief',
  incident: 'Incident',
  'threat-actor': 'Actor Brief',
  campaign: 'Campaign',
};

const initialReports: Report[] = [
  {
    id: 'rep-weekly-2026w19',
    title: 'Weekly CTI Brief — 2026 W19',
    type: 'weekly',
    tlp: 'GREEN',
    createdAt: '2026-05-12 09:00Z',
    author: 'Marcus Reyes',
    summary: 'Key changes in actor activity, new infrastructure, and prioritized IOCs for SOC triage.',
    sections: [
      { heading: 'Executive Summary', body: 'Velvet Jackal activity increased across payment ecosystems. Oxide Hydra shifted infrastructure and rotated web shells. Prioritize DNS beaconing and proxy hits on listed domains.' },
      { heading: 'Notable Campaigns', body: 'Night Market (Velvet Jackal) remained active. Ember Cart expanded to additional e-commerce plugins. Sand Reef remained in monitoring state.' },
      { heading: 'Recommended Actions', body: 'Block high-confidence domains, monitor rare subdomain patterns, validate PowerShell download cradle telemetry, and ensure EDR detection rules are updated.' },
    ],
  },
  {
    id: 'rep-actor-oxide-hydra',
    title: 'Threat Actor Brief — Oxide Hydra',
    type: 'threat-actor',
    tlp: 'AMBER',
    createdAt: '2026-05-09 15:30Z',
    author: 'A. Chen',
    summary: 'Long-term access, credential theft, and web shell persistence focusing on telecom and government.',
    sections: [
      { heading: 'Overview', body: 'Oxide Hydra favors exploitation of public-facing applications to establish web shell footholds and persists via account manipulation.' },
      { heading: 'TTPs', body: 'Observed T1190 exploitation, credential dumping, and web protocol C2. Infrastructure rotates in 7–14 day windows.' },
      { heading: 'Detections', body: 'Hunt for unusual web server child processes, anomalous admin logins, and repeated requests to uncommon script paths.' },
    ],
  },
  {
    id: 'rep-incident-skimmer',
    title: 'Incident Report — Payment Skimmer (Ember Cart)',
    type: 'incident',
    tlp: 'GREEN',
    createdAt: '2026-05-11 20:10Z',
    author: 'S. Patel',
    summary: 'Skimmer injection identified on third-party tag chain; containment and remediation actions documented.',
    sections: [
      { heading: 'Timeline', body: 'Initial detection via proxy alerts; confirmed injection on analytics tag chain; credentials and cards potentially impacted.' },
      { heading: 'Root Cause', body: 'Third-party script compromise with malicious obfuscated JavaScript injected into checkout flow.' },
      { heading: 'Remediation', body: 'Remove compromised tag, rotate credentials, implement CSP controls, and add integrity checks for third-party scripts.' },
    ],
  },
];

export default function ReportsContent() {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Report | null>(initialReports[0] ?? null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newReport, setNewReport] = useState<{ title: string; type: ReportType; tlp: Report['tlp']; summary: string }>({
    title: '',
    type: 'weekly',
    tlp: 'GREEN',
    summary: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => !q || r.title.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || typeLabel[r.type].toLowerCase().includes(q));
  }, [reports, query]);

  const nowTs = () => new Date().toISOString().slice(0, 16).replace('T', ' ') + 'Z';

  const openReport = (r: Report) => {
    setSelected(r);
    setViewerOpen(true);
  };

  const handleCreate = () => {
    const title = newReport.title.trim();
    if (!title) return;

    const id = `rep-${newReport.type}-${Date.now()}`;
    const created: Report = {
      id,
      title,
      type: newReport.type,
      tlp: newReport.tlp,
      createdAt: nowTs(),
      author: 'Marcus Reyes',
      summary: newReport.summary.trim() || '—',
      sections: [
        { heading: 'Executive Summary', body: newReport.summary.trim() || '—' },
        { heading: 'Findings', body: '—' },
        { heading: 'Recommendations', body: '—' },
      ],
    };
    setReports((prev) => [created, ...prev]);
    setSelected(created);
    setCreateOpen(false);
    setNewReport({ title: '', type: 'weekly', tlp: 'GREEN', summary: '' });
    setViewerOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Reports</h1>
            <p className="text-sm text-muted-foreground">Generate and distribute analyst-ready intelligence summaries</p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            <Plus size={16} /> New report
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
                  placeholder="Search reports..."
                  className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Library</p>
                <span className="text-xs font-mono-data text-muted-foreground">{filtered.length}</span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => openReport(r)}
                    className="w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{typeLabel[r.type]} · {r.author}</p>
                      </div>
                      <Badge variant={tlpVariant(r.tlp)}>TLP:{r.tlp}</Badge>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground font-mono-data">{r.createdAt}</p>
                  </button>
                ))}
                {filtered.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-foreground">No reports found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different query.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="card-elevated p-6">
              {!selected ? (
                <div className="py-12 text-center">
                  <FileText size={20} className="text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground">Select a report</p>
                  <p className="text-xs text-muted-foreground mt-1">Choose a report to preview and export.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-foreground truncate">{selected.title}</p>
                      <p className="text-sm text-muted-foreground">{typeLabel[selected.type]} · {selected.author}</p>
                      <p className="text-xs text-muted-foreground font-mono-data mt-1">{selected.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={tlpVariant(selected.tlp)}>TLP:{selected.tlp}</Badge>
                      <button
                        type="button"
                        onClick={() => openReport(selected)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-colors"
                      >
                        <Eye size={14} /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
                      >
                        <Download size={14} /> Export
                      </button>
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Summary</p>
                    <p className="text-sm text-foreground leading-relaxed">{selected.summary}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted/20 border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</p>
                      <p className="mt-2 text-sm font-semibold text-foreground">{typeLabel[selected.type]}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/20 border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Sections</p>
                      <p className="mt-2 text-sm font-semibold text-foreground">{selected.sections.length}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/20 border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Visibility</p>
                      <p className="mt-2 text-sm font-semibold text-foreground">TLP:{selected.tlp}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal open={viewerOpen} onClose={() => setViewerOpen(false)} title={selected?.title ?? 'Report'} size="lg">
        {!selected ? null : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{typeLabel[selected.type]} · {selected.author}</p>
                <p className="text-xs text-muted-foreground font-mono-data">{selected.createdAt}</p>
              </div>
              <Badge variant={tlpVariant(selected.tlp)}>TLP:{selected.tlp}</Badge>
            </div>
            <div className="p-4 rounded-lg bg-muted/30 border border-border">
              <p className="text-sm text-foreground leading-relaxed">{selected.summary}</p>
            </div>
            {selected.sections.map((s) => (
              <div key={`${selected.id}-${s.heading}`}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{s.heading}</p>
                <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{s.body}</p>
              </div>
            ))}
            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => setViewerOpen(false)}
                className="px-3 py-2 rounded-md bg-muted text-foreground text-sm font-semibold hover:bg-muted/70 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Report" size="md">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Title</label>
            <input
              value={newReport.title}
              onChange={(e) => setNewReport((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Weekly CTI Brief — 2026 W20"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Type</label>
              <select
                value={newReport.type}
                onChange={(e) => setNewReport((p) => ({ ...p, type: e.target.value as any }))}
                className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="weekly">Weekly Brief</option>
                <option value="incident">Incident</option>
                <option value="threat-actor">Actor Brief</option>
                <option value="campaign">Campaign</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">TLP</label>
              <select
                value={newReport.tlp}
                onChange={(e) => setNewReport((p) => ({ ...p, tlp: e.target.value as any }))}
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
            <label className="block text-sm font-medium text-foreground mb-1">Summary</label>
            <textarea
              value={newReport.summary}
              onChange={(e) => setNewReport((p) => ({ ...p, summary: e.target.value }))}
              className="w-full px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-24"
              placeholder="Short executive summary..."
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
              Create report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

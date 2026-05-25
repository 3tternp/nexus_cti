'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import type { LeakedCredential, Severity } from '@/lib/darkweb/types';

interface Props {
  credentials: LeakedCredential[];
}

const severityConfig: Record<Severity, { label: string; cls: string }> = {
  critical: { label: 'CRITICAL', cls: 'text-danger bg-danger/10 border-danger/30' },
  high: { label: 'HIGH', cls: 'text-warning bg-warning/10 border-warning/30' },
  medium: { label: 'MEDIUM', cls: 'text-info bg-info/10 border-info/30' },
  low: { label: 'LOW', cls: 'text-muted-foreground bg-muted border-border' },
};

const sourceTypeLabel: Record<string, { label: string; cls: string }> = {
  breach_db: { label: 'Breach DB', cls: 'text-info bg-info/10' },
  telegram: { label: 'Telegram', cls: 'text-primary bg-primary/10' },
  paste_site: { label: 'Paste Site', cls: 'text-warning bg-warning/10' },
  darkweb_forum: { label: 'Dark Web', cls: 'text-danger bg-danger/10' },
};

const tlpConfig: Record<string, string> = {
  RED: 'text-danger bg-danger/10 border-danger/30',
  AMBER: 'text-warning bg-warning/10 border-warning/30',
  GREEN: 'text-success bg-success/10 border-success/30',
  WHITE: 'text-muted-foreground bg-muted border-border',
};

function PasswordCell({ masked }: { masked: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="flex items-center gap-1 font-mono text-xs">
      {show ? masked : '••••••••'}
      <button
        onClick={() => setShow(!show)}
        className="text-muted-foreground hover:text-foreground transition-colors"
        title={show ? 'Hide' : 'Reveal masked password'}
      >
        {show ? <EyeOff size={11} /> : <Eye size={11} />}
      </button>
    </span>
  );
}

export default function LeakedCredentialsTable({ credentials }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sortField, setSortField] = useState<'breachDate' | 'severity' | 'source'>('breachDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const severityOrder: Severity[] = ['critical', 'high', 'medium', 'low'];

  const sorted = [...credentials].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'breachDate') {
      cmp = a.breachDate.localeCompare(b.breachDate);
    } else if (sortField === 'severity') {
      cmp = severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity);
    } else {
      cmp = a.source.localeCompare(b.source);
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  function toggleSort(field: typeof sortField) {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('desc'); }
  }

  function SortIcon({ field }: { field: typeof sortField }) {
    if (sortField !== field) return <ChevronDown size={11} className="text-muted-foreground/40" />;
    return sortDir === 'desc'
      ? <ChevronDown size={11} className="text-primary" />
      : <ChevronUp size={11} className="text-primary" />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider w-8"></th>
            <th className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider">Email / Username</th>
            <th className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider">Password</th>
            <th
              className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground select-none"
              onClick={() => toggleSort('source')}
            >
              <span className="flex items-center gap-1">Source <SortIcon field="source" /></span>
            </th>
            <th
              className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground select-none"
              onClick={() => toggleSort('severity')}
            >
              <span className="flex items-center gap-1">Severity <SortIcon field="severity" /></span>
            </th>
            <th
              className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground select-none"
              onClick={() => toggleSort('breachDate')}
            >
              <span className="flex items-center gap-1">Breach Date <SortIcon field="breachDate" /></span>
            </th>
            <th className="text-left px-4 py-2.5 text-2xs font-semibold text-muted-foreground uppercase tracking-wider">TLP</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((cred) => {
            const sev = severityConfig[cred.severity];
            const srcType = sourceTypeLabel[cred.sourceType];
            const isExpanded = expanded === cred.id;
            return (
              <React.Fragment key={cred.id}>
                <tr
                  className={`border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer ${isExpanded ? 'bg-muted/30' : ''}`}
                  onClick={() => setExpanded(isExpanded ? null : cred.id)}
                >
                  <td className="px-4 py-3">
                    {cred.severity === 'critical' && (
                      <ShieldAlert size={13} className="text-danger" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-foreground">{cred.email}</p>
                    <p className="text-2xs text-muted-foreground">@{cred.username}</p>
                  </td>
                  <td className="px-4 py-3">
                    <PasswordCell masked={cred.passwordMasked} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className={`inline-flex items-center text-2xs font-medium px-1.5 py-0.5 rounded w-fit ${srcType.cls}`}>
                        {srcType.label}
                      </span>
                      <span className="text-2xs text-muted-foreground truncate max-w-[160px]" title={cred.source}>
                        {cred.source}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center text-2xs font-semibold px-2 py-0.5 rounded border ${sev.cls}`}>
                      {sev.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{cred.breachDate}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex text-2xs font-bold px-1.5 py-0.5 rounded border ${tlpConfig[cred.tlp]}`}>
                      TLP:{cred.tlp}
                    </span>
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="border-b border-border/50 bg-muted/10">
                    <td colSpan={7} className="px-6 py-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                        <div>
                          <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Data Types Exposed</p>
                          <div className="flex flex-wrap gap-1">
                            {cred.dataTypes.map((dt) => (
                              <span key={dt} className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border text-2xs">
                                {dt.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Discovered</p>
                          <p className="font-mono text-foreground">{cred.discoveredDate}</p>
                        </div>
                        {cred.telegramChannel && (
                          <div>
                            <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Telegram Channel</p>
                            <p className="text-primary font-mono flex items-center gap-1">
                              {cred.telegramChannel}
                              <ExternalLink size={11} />
                            </p>
                          </div>
                        )}
                        {cred.passwordHash && (
                          <div>
                            <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Password Hash</p>
                            <p className="font-mono text-muted-foreground break-all">{cred.passwordHash}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Verified</p>
                          <span className={`text-2xs font-semibold ${cred.verified ? 'text-success' : 'text-muted-foreground'}`}>
                            {cred.verified ? 'Confirmed' : 'Unverified'}
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import { Timer } from 'lucide-react';

const decayByType = [
  { id: 'dt-ipv4', type: 'IPv4', active: 1842304, aging: 312847, expired: 98432, halfLife: '7d' },
  {
    id: 'dt-domain',
    type: 'Domain',
    active: 1103847,
    aging: 234102,
    expired: 67893,
    halfLife: '30d',
  },
  {
    id: 'dt-hash',
    type: 'File Hash',
    active: 742193,
    aging: 89304,
    expired: 23418,
    halfLife: '90d',
  },
  { id: 'dt-url', type: 'URL', active: 318402, aging: 78432, expired: 41203, halfLife: '14d' },
  { id: 'dt-cve', type: 'CVE', active: 43218, aging: 0, expired: 0, halfLife: 'Never' },
];

export default function DecayStatusPanel() {
  return (
    <div className="card-elevated h-full">
      <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
        <Timer size={15} className="text-muted-foreground" />
        <h3 className="text-sm font-semibold text-foreground">Decay State by Type</h3>
      </div>
      <div className="p-4 space-y-3">
        {decayByType?.map((row) => {
          const total = row?.active + row?.aging + row?.expired;
          const activePct = total > 0 ? (row?.active / total) * 100 : 0;
          const agingPct = total > 0 ? (row?.aging / total) * 100 : 0;
          const expiredPct = total > 0 ? (row?.expired / total) * 100 : 0;

          return (
            <Link
              key={row?.id}
              href={`/ioc-explorer?types=${encodeURIComponent(row?.type === 'File Hash' ? 'SHA256' : row?.type)}`}
              className="block p-3 rounded-md bg-muted/40 hover:bg-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-foreground">{row?.type}</span>
                <span className="text-2xs font-mono-data text-muted-foreground">
                  t½ = {row?.halfLife}
                </span>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden gap-0.5 mb-2">
                <div
                  className="bg-success rounded-full transition-all"
                  style={{ width: `${activePct}%` }}
                />
                <div
                  className="bg-warning rounded-full transition-all"
                  style={{ width: `${agingPct}%` }}
                />
                <div
                  className="bg-danger rounded-full transition-all"
                  style={{ width: `${expiredPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1 text-center">
                {[
                  {
                    id: `${row?.id}-a`,
                    label: 'Active',
                    value: row?.active,
                    color: 'text-success',
                  },
                  { id: `${row?.id}-ag`, label: 'Aging', value: row?.aging, color: 'text-warning' },
                  {
                    id: `${row?.id}-e`,
                    label: 'Expired',
                    value: row?.expired,
                    color: 'text-danger',
                  },
                ]?.map((s) => (
                  <div key={s?.id}>
                    <p className={`text-xs font-bold font-mono-data ${s?.color}`}>
                      {s?.value === 0
                        ? '—'
                        : s?.value > 999
                          ? `${(s?.value / 1000)?.toFixed(0)}k`
                          : s?.value}
                    </p>
                    <p className="text-2xs text-muted-foreground">{s?.label}</p>
                  </div>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import { Timer } from 'lucide-react';

const decayBreakdown = [
  { id: 'decay-active-aging', label: 'ACTIVE → AGING', count: 1842, color: 'bg-warning' },
  { id: 'decay-aging-expired', label: 'AGING → EXPIRED', count: 7203, color: 'bg-danger' },
  {
    id: 'decay-expired-archived',
    label: 'EXPIRED → ARCHIVED',
    count: 3156,
    color: 'bg-muted-foreground',
  },
];

export default function DecayEventsCard() {
  const total = decayBreakdown?.reduce((s, d) => s + d?.count, 0);

  return (
    <div className="card-elevated p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Timer size={15} className="text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">Decay Events</p>
        </div>
        <span className="text-2xl font-bold text-foreground font-mono-data">
          {total?.toLocaleString()}
        </span>
      </div>
      <div className="space-y-3">
        {decayBreakdown?.map((item) => {
          const pct = Math.round((item?.count / total) * 100);
          return (
            <Link
              key={item?.id}
              href="/ioc-explorer?dateRange=24h"
              className="block rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-2xs font-medium text-muted-foreground uppercase tracking-wide">
                  {item?.label}
                </span>
                <span className="text-xs font-semibold text-foreground font-mono-data">
                  {item?.count?.toLocaleString()}
                </span>
              </div>
              <div className="confidence-bar">
                <div
                  className={`h-full rounded-full ${item?.color} transition-all`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>
      <p className="text-2xs text-muted-foreground mt-3 pt-3 border-t border-border">
        Decay job ran · 2026-05-14 06:00:00 UTC
      </p>
    </div>
  );
}

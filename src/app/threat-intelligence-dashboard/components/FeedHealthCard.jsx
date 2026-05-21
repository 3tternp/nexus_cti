import React from 'react';
import Link from 'next/link';
import { Radio, AlertTriangle } from 'lucide-react';

export default function FeedHealthCard() {
  const healthy = 9;
  const total = 12;
  const pct = Math.round((healthy / total) * 100);

  return (
    <Link
      href="/feed-manager"
      className="card-elevated-hover p-5 h-full min-h-[130px] flex flex-col justify-between border-warning/20 focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="absolute inset-0 bg-warning/3 rounded-md pointer-events-none" />
      <div className="relative flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Feed Health
        </p>
        <div className="w-8 h-8 rounded-md bg-warning/10 border border-warning/20 flex items-center justify-center">
          <Radio size={14} className="text-warning" />
        </div>
      </div>
      <div className="relative">
        <p className="text-3xl font-bold text-foreground font-mono-data">{pct}%</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <AlertTriangle size={12} className="text-warning" />
          <span className="text-xs text-warning font-medium">2 feeds degraded, 1 error</span>
        </div>
      </div>
      <div className="relative mt-2">
        <div className="confidence-bar">
          <div
            className="h-full rounded-full bg-warning transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-2xs text-muted-foreground mt-1">
          {healthy}/{total} feeds operational
        </p>
      </div>
    </Link>
  );
}

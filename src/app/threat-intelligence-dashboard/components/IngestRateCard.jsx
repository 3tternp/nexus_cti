import React from 'react';
import Link from 'next/link';
import { Zap, TrendingDown } from 'lucide-react';

export default function IngestRateCard() {
  return (
    <Link
      href="/feed-manager"
      className="card-elevated-hover p-5 h-full min-h-[130px] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Ingest Rate
        </p>
        <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Zap size={14} className="text-primary" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground font-mono-data">18,432</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <TrendingDown size={12} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-medium">–6.2% vs. yesterday</span>
        </div>
      </div>
      <p className="text-2xs text-muted-foreground mt-2">New IOCs ingested · Last 24h</p>
    </Link>
  );
}

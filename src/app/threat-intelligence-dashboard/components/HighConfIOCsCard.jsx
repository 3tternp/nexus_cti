import React from 'react';
import Link from 'next/link';
import { ShieldAlert, TrendingUp } from 'lucide-react';

export default function HighConfIOCsCard() {
  return (
    <Link
      href="/ioc-explorer?confidenceMin=80"
      className="card-elevated-hover p-5 h-full min-h-[130px] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          High-Conf IOCs
        </p>
        <div className="w-8 h-8 rounded-md bg-danger/10 border border-danger/20 flex items-center justify-center">
          <ShieldAlert size={14} className="text-danger" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-danger font-mono-data">2,847</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <TrendingUp size={12} className="text-danger" />
          <span className="text-xs text-danger font-medium">+341 in last 4h</span>
        </div>
      </div>
      <p className="text-2xs text-muted-foreground mt-2">
        Confidence score ≥ 80 · Directly actionable
      </p>
    </Link>
  );
}

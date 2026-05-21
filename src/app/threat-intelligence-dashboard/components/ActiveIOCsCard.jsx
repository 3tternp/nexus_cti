import React from 'react';
import Link from 'next/link';
import { TrendingUp, Database } from 'lucide-react';

export default function ActiveIOCsCard() {
  return (
    <Link
      href="/ioc-explorer?decayState=ACTIVE"
      className="card-elevated-hover p-5 h-full min-h-[130px] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          Active IOCs
        </p>
        <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Database size={14} className="text-primary" />
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-foreground font-mono-data">4,218,304</p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <TrendingUp size={12} className="text-success" />
          <span className="text-xs text-success font-medium">+12,847 today</span>
        </div>
      </div>
      <p className="text-2xs text-muted-foreground mt-2">Non-expired · Non-archived</p>
    </Link>
  );
}

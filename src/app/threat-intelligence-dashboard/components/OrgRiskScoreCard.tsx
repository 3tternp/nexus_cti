'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { TrendingDown, AlertTriangle } from 'lucide-react';

const OrgRiskRadialChart = dynamic(() => import('./OrgRiskRadialChart'), { ssr: false });

export default function OrgRiskScoreCard() {
  return (
    <Link
      href="/alerts?status=unreviewed"
      className="card-elevated h-full min-h-[280px] p-5 flex flex-col glow-red relative overflow-hidden border-danger/20 focus:outline-none focus:ring-2 focus:ring-ring"
    >
      {/* Alert tint */}
      <div className="absolute inset-0 bg-danger/3 pointer-events-none" />
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
              Org Risk Score
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              North Star Metric · Asset-correlated
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-danger/10 border border-danger/20">
            <AlertTriangle size={11} className="text-danger" />
            <span className="text-2xs font-semibold text-danger">ELEVATED</span>
          </div>
        </div>

        <div className="flex items-center justify-center flex-1">
          <OrgRiskRadialChart />
        </div>

        <div className="grid grid-cols-3 gap-3 mt-3">
          {[
            { id: 'rs-critical', label: 'Critical', value: '3', color: 'text-danger' },
            { id: 'rs-high', label: 'High', value: '11', color: 'text-warning' },
            { id: 'rs-medium', label: 'Medium', value: '28', color: 'text-primary' },
          ]?.map((item) => (
            <div key={item?.id} className="text-center p-2 rounded-md bg-muted/60">
              <p className={`text-lg font-bold font-mono-data ${item?.color}`}>{item?.value}</p>
              <p className="text-2xs text-muted-foreground">{item?.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-border">
          <TrendingDown size={12} className="text-danger" />
          <span className="text-xs text-danger font-medium">+8.3 pts from yesterday</span>
          <span className="text-2xs text-muted-foreground ml-auto">3 IOCs matched assets</span>
        </div>
      </div>
    </Link>
  );
}

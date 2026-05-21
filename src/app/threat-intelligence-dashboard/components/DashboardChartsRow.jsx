'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const IOCIngestChart = dynamic(() => import('./IOCIngestChart'), { ssr: false });
const IOCTypeDistChart = dynamic(() => import('./IOCTypeDistChart'), { ssr: false });

export default function DashboardChartsRow() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      <Link
        href="/feed-manager"
        className="xl:col-span-3 card-elevated p-5 focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-semibold text-foreground">IOC Ingest Volume</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              14-day ingestion timeline by source category
            </p>
          </div>
          <div className="flex items-center gap-3 text-2xs text-muted-foreground">
            {[
              { id: 'leg-malware', color: 'bg-primary', label: 'Malware' },
              { id: 'leg-network', color: 'bg-success', label: 'Network' },
              { id: 'leg-phishing', color: 'bg-warning', label: 'Phishing' },
            ]?.map((l) => (
              <div key={l?.id} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${l?.color}`} />
                <span>{l?.label}</span>
              </div>
            ))}
          </div>
        </div>
        <IOCIngestChart />
      </Link>
      <Link
        href="/ioc-explorer?decayState=ACTIVE"
        className="xl:col-span-2 card-elevated p-5 focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-foreground">IOC Type Distribution</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Active IOCs by indicator type</p>
        </div>
        <IOCTypeDistChart />
      </Link>
    </div>
  );
}

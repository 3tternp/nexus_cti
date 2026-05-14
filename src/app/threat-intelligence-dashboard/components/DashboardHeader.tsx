import React from 'react';
import { RefreshCw, Download, Calendar, Bell } from 'lucide-react';

export default function DashboardHeader() {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Threat Intelligence Dashboard</h1>
        <div className="flex items-center gap-2 mt-1">
          <span className="pulse-dot pulse-dot-green" />
          <p className="text-sm text-muted-foreground">
            Live · Last updated <span className="font-mono-data text-xs text-foreground">2026-05-14 06:28:44 UTC</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-muted border border-border text-sm text-muted-foreground">
          <Calendar size={14} />
          <span className="text-xs">Last 24h</span>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-muted border border-border text-sm text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all">
          <RefreshCw size={14} />
          <span className="text-xs">Refresh</span>
        </button>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-muted border border-border text-sm text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all">
          <Download size={14} />
          <span className="text-xs">Export</span>
        </button>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-md bg-muted border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </button>
      </div>
    </div>
  );
}
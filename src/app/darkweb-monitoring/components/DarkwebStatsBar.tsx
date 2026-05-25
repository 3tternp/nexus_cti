'use client';

import React from 'react';
import { AlertTriangle, Database, Eye, Zap } from 'lucide-react';

interface Stat {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

const stats: Stat[] = [
  {
    label: 'Total Leaked Credentials',
    value: '38.2B',
    sub: '+2.1M this week',
    icon: Database,
    color: 'text-danger',
    bg: 'bg-danger/10',
  },
  {
    label: 'Critical Exposures',
    value: '6',
    sub: 'Requires immediate action',
    icon: AlertTriangle,
    color: 'text-warning',
    bg: 'bg-warning/10',
  },
  {
    label: 'Monitored Domains',
    value: '5',
    sub: '3 with active alerts',
    icon: Eye,
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    label: 'Active Telegram Channels',
    value: '4',
    sub: 'Last post 2h ago',
    icon: Zap,
    color: 'text-success',
    bg: 'bg-success/10',
  },
];

export default function DarkwebStatsBar() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="bg-card border border-border rounded-lg p-4 flex gap-3 items-start">
            <div className={`w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0 ${s.bg}`}>
              <Icon size={18} className={s.color} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground truncate">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-2xs text-muted-foreground">{s.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

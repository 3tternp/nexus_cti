'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,  } from 'recharts';

const data = [
  { date: 'May 01', malware: 12400, network: 8200, phishing: 3100 },
  { date: 'May 02', malware: 15300, network: 9400, phishing: 4200 },
  { date: 'May 03', malware: 11200, network: 7800, phishing: 2900 },
  { date: 'May 04', malware: 9800, network: 6300, phishing: 2400 },
  { date: 'May 05', malware: 13700, network: 10200, phishing: 5100 },
  { date: 'May 06', malware: 18900, network: 14300, phishing: 7800 },
  { date: 'May 07', malware: 16400, network: 11200, phishing: 6300 },
  { date: 'May 08', malware: 14200, network: 9800, phishing: 4900 },
  { date: 'May 09', malware: 21300, network: 16700, phishing: 9200 },
  { date: 'May 10', malware: 19800, network: 15300, phishing: 8400 },
  { date: 'May 11', malware: 17400, network: 12800, phishing: 6700 },
  { date: 'May 12', malware: 22100, network: 17400, phishing: 10300 },
  { date: 'May 13', malware: 20600, network: 15900, phishing: 9100 },
  { date: 'May 14', malware: 18432, network: 14200, phishing: 7900 },
];

interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card-elevated px-3 py-2.5 shadow-lg min-w-[160px]">
      <p className="text-xs font-semibold text-foreground mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={`tip-${entry.name}`} className="flex items-center justify-between gap-4 text-xs">
          <span className="text-muted-foreground capitalize">{entry.name}</span>
          <span className="font-semibold font-mono-data" style={{ color: entry.color }}>{entry.value.toLocaleString()}</span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 text-xs mt-1.5 pt-1.5 border-t border-border">
        <span className="text-muted-foreground">Total</span>
        <span className="font-bold text-foreground font-mono-data">
          {payload.reduce((s, e) => s + e.value, 0).toLocaleString()}
        </span>
      </div>
    </div>
  );
}

export default function IOCIngestChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gradMalware" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradNetwork" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--success)" stopOpacity={0.25} />
            <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradPhishing" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--warning)" stopOpacity={0.2} />
            <stop offset="95%" stopColor="var(--warning)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="malware" stroke="var(--primary)" strokeWidth={2} fill="url(#gradMalware)" />
        <Area type="monotone" dataKey="network" stroke="var(--success)" strokeWidth={2} fill="url(#gradNetwork)" />
        <Area type="monotone" dataKey="phishing" stroke="var(--warning)" strokeWidth={2} fill="url(#gradPhishing)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
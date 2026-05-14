'use client';

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';

const data = [
  { type: 'IPv4', count: 1842304, color: 'var(--primary)' },
  { type: 'Domain', count: 1103847, color: 'var(--success)' },
  { type: 'Hash', count: 742193, color: 'var(--warning)' },
  { type: 'URL', count: 318402, color: 'var(--accent)' },
  { type: 'Email', count: 124806, color: '#A78BFA' },
  { type: 'CVE', count: 43218, color: '#F472B6' },
  { type: 'YARA', count: 28934, color: '#34D399' },
  { type: 'JA3', count: 14600, color: '#60A5FA' },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { type: string; color: string } }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="card-elevated px-3 py-2 shadow-lg">
      <p className="text-xs font-semibold text-foreground">{d.payload.type}</p>
      <p className="text-sm font-bold font-mono-data mt-1" style={{ color: d.payload.color }}>
        {d.value.toLocaleString()}
      </p>
    </div>
  );
}

export default function IOCTypeDistChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={20}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="type" tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="count" radius={[3, 3, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-type-${index}`} fill={entry.color} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
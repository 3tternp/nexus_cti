'use client';

import React, { useState } from 'react';
import { MessageSquare, Users, TrendingUp, Clock, AlertTriangle, ToggleLeft, ToggleRight, ChevronDown, ChevronUp } from 'lucide-react';
import { mockTelegramChannels } from '@/lib/darkweb/mockData';
import type { TelegramChannel } from '@/lib/darkweb/types';

function riskColor(score: number) {
  if (score >= 90) return 'text-danger';
  if (score >= 70) return 'text-warning';
  return 'text-success';
}

function riskBg(score: number) {
  if (score >= 90) return 'bg-danger';
  if (score >= 70) return 'bg-warning';
  return 'bg-success';
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'Just now';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function formatNum(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
  return n.toString();
}

function ChannelCard({ channel }: { channel: TelegramChannel }) {
  const [expanded, setExpanded] = useState(false);
  const [monitored, setMonitored] = useState(channel.monitored);

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${monitored ? 'border-primary/30 bg-card' : 'border-border bg-muted/20'}`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <MessageSquare size={18} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{channel.name}</p>
              <p className="text-xs text-primary font-mono">{channel.handle}</p>
            </div>
          </div>
          <button
            onClick={() => setMonitored(!monitored)}
            className="flex items-center gap-1.5 text-xs font-medium transition-colors"
          >
            {monitored ? (
              <><ToggleRight size={18} className="text-primary" /><span className="text-primary">Monitored</span></>
            ) : (
              <><ToggleLeft size={18} className="text-muted-foreground" /><span className="text-muted-foreground">Off</span></>
            )}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-0.5">
              <Users size={11} />
              <span className="text-2xs uppercase tracking-wider font-medium">Subscribers</span>
            </div>
            <p className="text-sm font-bold text-foreground">{formatNum(channel.subscribers)}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-0.5">
              <AlertTriangle size={11} />
              <span className="text-2xs uppercase tracking-wider font-medium">Dumps</span>
            </div>
            <p className="text-sm font-bold text-foreground">{formatNum(channel.credDumpsCount)}</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground mb-0.5">
              <TrendingUp size={11} />
              <span className="text-2xs uppercase tracking-wider font-medium">Risk</span>
            </div>
            <p className={`text-sm font-bold ${riskColor(channel.riskScore)}`}>{channel.riskScore}</p>
          </div>
        </div>

        {/* Risk bar */}
        <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${riskBg(channel.riskScore)}`}
            style={{ width: `${channel.riskScore}%` }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-2xs text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
            {channel.category}
          </span>
          <div className="flex items-center gap-1 text-2xs text-muted-foreground">
            <Clock size={10} />
            {timeAgo(channel.lastActivity)}
          </div>
        </div>
      </div>

      {/* Recent posts toggle */}
      <div
        className="border-t border-border px-4 py-2 flex items-center justify-between cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-2xs font-medium text-muted-foreground">
          Recent Posts ({channel.recentPosts.length})
        </span>
        {expanded ? <ChevronUp size={13} className="text-muted-foreground" /> : <ChevronDown size={13} className="text-muted-foreground" />}
      </div>

      {expanded && (
        <div className="border-t border-border divide-y divide-border/50">
          {channel.recentPosts.map((post) => (
            <div key={post.id} className="px-4 py-3">
              <p className="text-xs text-foreground leading-relaxed line-clamp-3">{post.content}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-2xs text-muted-foreground">{timeAgo(post.timestamp)}</span>
                {post.credentialsFound > 0 && (
                  <span className="text-2xs font-semibold text-danger bg-danger/10 px-1.5 py-0.5 rounded">
                    {formatNum(post.credentialsFound)} creds
                  </span>
                )}
                {post.keywords.slice(0, 3).map((kw) => (
                  <span key={kw} className="text-2xs text-primary bg-primary/10 px-1.5 py-0.5 rounded font-mono">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TelegramIntelPanel() {
  const [filter, setFilter] = useState<'all' | 'monitored'>('all');
  const channels = filter === 'monitored'
    ? mockTelegramChannels.filter((c) => c.monitored)
    : mockTelegramChannels;

  const totalPosts = mockTelegramChannels.reduce((s, c) => s + c.recentPosts.length, 0);
  const totalCreds = mockTelegramChannels
    .flatMap((c) => c.recentPosts)
    .reduce((s, p) => s + p.credentialsFound, 0);

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Channels Tracked', value: mockTelegramChannels.length.toString(), color: 'text-primary' },
          { label: 'Recent Posts', value: totalPosts.toString(), color: 'text-warning' },
          { label: 'Creds in Posts', value: formatNum(totalCreds), color: 'text-danger' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-lg px-4 py-3 text-center">
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            <p className="text-2xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'monitored'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-all ${
              filter === f
                ? 'bg-primary/20 text-primary border-primary/40'
                : 'bg-muted text-muted-foreground border-border hover:text-foreground'
            }`}
          >
            {f === 'all' ? 'All Channels' : 'Monitored Only'}
          </button>
        ))}
      </div>

      {/* Channel grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {channels.map((ch) => (
          <ChannelCard key={ch.id} channel={ch} />
        ))}
      </div>
    </div>
  );
}

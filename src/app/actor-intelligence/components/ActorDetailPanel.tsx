'use client';

import React, { useState } from 'react';
import { ThreatActor } from '../data/actorData';
import Badge from '@/components/ui/Badge';
import { Shield, Target, Globe, Calendar, ChevronDown, ChevronUp, Hash } from 'lucide-react';

interface ActorDetailPanelProps {
  actor: ThreatActor;
}

const tlpColors: Record<string, string> = {
  WHITE: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  GREEN: 'bg-green-500/10 text-green-400 border-green-500/20',
  AMBER: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  RED: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const campaignStatusVariant: Record<string, 'danger' | 'warning' | 'success' | 'info'> = {
  Active: 'danger',
  Dormant: 'warning',
  Concluded: 'info',
};

const confidenceBar = (conf: number) => {
  if (conf >= 85) return 'bg-red-500';
  if (conf >= 70) return 'bg-orange-500';
  if (conf >= 55) return 'bg-yellow-500';
  return 'bg-blue-500';
};

export default function ActorDetailPanel({ actor }: ActorDetailPanelProps) {
  const [expandedCampaign, setExpandedCampaign] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {/* Profile header */}
      <div className="card-elevated p-5">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <Shield size={22} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-foreground mb-0.5">{actor.name}</h2>
            <p className="text-xs text-muted-foreground mb-2">{actor.aliases.join(' · ')}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xs font-mono-data px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold">
                {actor.attackGroup}
              </span>
              <span className="text-2xs text-muted-foreground flex items-center gap-1">
                <Globe size={10} /> {actor.origin}
              </span>
              <span className="text-2xs text-muted-foreground flex items-center gap-1">
                <Calendar size={10} /> Since {actor.firstSeen.slice(0, 4)}
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed mb-4">{actor.description}</p>

        {/* Motivation */}
        <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border/50 mb-4">
          <Target size={13} className="text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-2xs font-semibold text-foreground mb-0.5">Motivation</p>
            <p className="text-xs text-muted-foreground">{actor.motivation}</p>
          </div>
        </div>

        {/* Target sectors */}
        <div className="mb-4">
          <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Target Sectors</p>
          <div className="flex flex-wrap gap-1.5">
            {actor.targetSectors.map((s) => (
              <span key={`sector-${s}`} className="text-2xs px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* ATT&CK Techniques */}
        <div>
          <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">ATT&CK Techniques</p>
          <div className="space-y-1.5">
            {actor.attackTechniques.map((t) => (
              <div key={`tech-${t.id}`} className="flex items-center gap-2">
                <span className="text-2xs font-mono-data px-1.5 py-0.5 rounded bg-muted text-primary border border-border w-14 text-center flex-shrink-0">
                  {t.id}
                </span>
                <span className="text-2xs text-foreground flex-1">{t.name}</span>
                <span className="text-2xs text-muted-foreground">{t.tactic}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Linked IOCs */}
      <div className="card-elevated overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2">
            <Hash size={13} className="text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Linked IOCs</h3>
          </div>
          <span className="text-2xs text-muted-foreground">{actor.linkedIOCs.length} indicators</span>
        </div>
        <div className="divide-y divide-border/50">
          {actor.linkedIOCs.map((ioc) => (
            <div key={ioc.id} className="px-5 py-3 hover:bg-muted/20 transition-colors">
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className={`text-2xs px-1.5 py-0.5 rounded border font-mono-data ${tlpColors[ioc.tlp]}`}>
                    TLP:{ioc.tlp}
                  </span>
                  <span className="text-2xs px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground">
                    {ioc.type}
                  </span>
                  <code className="text-xs font-mono-data text-foreground truncate max-w-[200px]">{ioc.value}</code>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${confidenceBar(ioc.confidence)}`}
                      style={{ width: `${ioc.confidence}%` }}
                    />
                  </div>
                  <span className="text-2xs font-mono-data text-muted-foreground w-7 text-right">{ioc.confidence}%</span>
                </div>
              </div>
              <p className="text-2xs text-muted-foreground">{ioc.description}</p>
              <p className="text-2xs text-muted-foreground mt-0.5">Last seen: {ioc.lastSeen}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Campaigns */}
      <div className="card-elevated overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2">
            <Target size={13} className="text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Campaigns</h3>
          </div>
          <span className="text-2xs text-muted-foreground">{actor.campaigns.length} total</span>
        </div>
        <div className="divide-y divide-border/50">
          {actor.campaigns.map((camp) => (
            <div key={camp.id} className="px-5 py-3.5">
              <button
                className="w-full text-left"
                onClick={() => setExpandedCampaign(expandedCampaign === camp.id ? null : camp.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">{camp.name}</span>
                      <Badge variant={campaignStatusVariant[camp.status]}>{camp.status}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-2xs text-muted-foreground">
                      <span>Started: {camp.startDate}</span>
                      {camp.endDate && <span>Ended: {camp.endDate}</span>}
                      <span className="font-mono-data text-foreground">{camp.iocCount} IOCs</span>
                    </div>
                  </div>
                  {expandedCampaign === camp.id ? (
                    <ChevronUp size={14} className="text-muted-foreground flex-shrink-0 mt-1" />
                  ) : (
                    <ChevronDown size={14} className="text-muted-foreground flex-shrink-0 mt-1" />
                  )}
                </div>
              </button>

              {expandedCampaign === camp.id && (
                <div className="mt-3 pt-3 border-t border-border/50 space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">{camp.description}</p>
                  <div>
                    <p className="text-2xs font-semibold text-muted-foreground mb-1.5">Target Sectors</p>
                    <div className="flex flex-wrap gap-1">
                      {camp.targetSectors.map((s) => (
                        <span key={`cs-${s}`} className="text-2xs px-1.5 py-0.5 rounded bg-muted border border-border text-muted-foreground">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-2xs font-semibold text-muted-foreground mb-1.5">TTPs</p>
                    <div className="flex flex-wrap gap-1">
                      {camp.ttps.map((t) => (
                        <span key={`cttp-${t}`} className="text-2xs font-mono-data px-1.5 py-0.5 rounded bg-muted text-primary border border-border">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

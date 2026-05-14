'use client';

import React from 'react';
import { ThreatActor } from '../data/actorData';
import Badge from '@/components/ui/Badge';
import { Shield, Target, Activity } from 'lucide-react';

interface ActorProfileCardProps {
  actor: ThreatActor;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const sophVariant: Record<string, 'danger' | 'warning' | 'info'> = {
  'Nation-State': 'danger',
  'eCrime': 'warning',
  'Hacktivist': 'info',
};

const riskColor = (score: number) => {
  if (score >= 90) return 'text-red-400';
  if (score >= 70) return 'text-orange-400';
  if (score >= 50) return 'text-yellow-400';
  return 'text-green-400';
};

const riskBg = (score: number) => {
  if (score >= 90) return 'bg-red-500/10 border-red-500/20';
  if (score >= 70) return 'bg-orange-500/10 border-orange-500/20';
  if (score >= 50) return 'bg-yellow-500/10 border-yellow-500/20';
  return 'bg-green-500/10 border-green-500/20';
};

export default function ActorProfileCard({ actor, isSelected, onSelect }: ActorProfileCardProps) {
  return (
    <button
      onClick={() => onSelect(actor.id)}
      className={`w-full text-left rounded-xl border transition-all duration-200 p-4 group ${
        isSelected
          ? 'bg-primary/5 border-primary/40 shadow-lg shadow-primary/5'
          : 'bg-card border-border hover:border-primary/30 hover:bg-muted/30'
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-bold text-foreground">{actor.name}</span>
            <Badge variant={sophVariant[actor.sophistication]}>{actor.sophistication}</Badge>
          </div>
          <p className="text-2xs text-muted-foreground truncate">{actor.aliases.slice(0, 3).join(' · ')}</p>
        </div>
        <div className={`flex-shrink-0 rounded-lg border px-2.5 py-1.5 ${riskBg(actor.riskScore)}`}>
          <p className={`text-lg font-bold font-mono-data leading-none ${riskColor(actor.riskScore)}`}>{actor.riskScore}</p>
          <p className="text-2xs text-muted-foreground text-center">risk</p>
        </div>
      </div>

      {/* Motivation */}
      <div className="flex items-center gap-1.5 mb-3">
        <Target size={11} className="text-muted-foreground flex-shrink-0" />
        <p className="text-2xs text-muted-foreground">{actor.motivation}</p>
      </div>

      {/* ATT&CK Group */}
      <div className="flex items-center gap-2 mb-3">
        <Shield size={11} className="text-primary flex-shrink-0" />
        <span className="text-2xs font-mono-data text-primary font-semibold">{actor.attackGroup}</span>
        <span className="text-2xs text-muted-foreground">· Origin: {actor.origin}</span>
      </div>

      {/* Techniques */}
      <div className="flex flex-wrap gap-1 mb-3">
        {actor.attackTechniques.slice(0, 4).map((t) => (
          <span
            key={`${actor.id}-${t.id}`}
            className="text-2xs font-mono-data px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border"
          >
            {t.id}
          </span>
        ))}
        {actor.attackTechniques.length > 4 && (
          <span className="text-2xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
            +{actor.attackTechniques.length - 4}
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/50">
        <div className="text-center">
          <p className="text-sm font-bold font-mono-data text-foreground">{actor.iocCount.toLocaleString()}</p>
          <p className="text-2xs text-muted-foreground">IOCs</p>
        </div>
        <div className="text-center border-x border-border/50">
          <p className="text-sm font-bold font-mono-data text-primary">{actor.activeCampaigns}</p>
          <p className="text-2xs text-muted-foreground">Campaigns</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Activity size={10} className="text-danger" />
            <p className="text-xs font-semibold text-foreground">{actor.lastActivity}</p>
          </div>
          <p className="text-2xs text-muted-foreground">Last seen</p>
        </div>
      </div>
    </button>
  );
}

import React from 'react';
import Link from 'next/link';
import { ChevronRight, MapPin, TrendingUp, Users } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { activeThreatActors, type ActorCategory } from '@/lib/threatActors';

const categoryVariant: Record<ActorCategory, 'danger' | 'warning' | 'info'> = {
  'Nation-State': 'danger',
  eCrime: 'warning',
  Hacktivist: 'info',
  Fraud: 'warning',
};

export default function ThreatActorPanel() {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Users size={15} className="text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Active Threat Actors</h3>
        </div>
        <span className="text-2xs text-muted-foreground">Targeting your sector - Last 30d</span>
      </div>
      <div className="divide-y divide-border/50">
        {activeThreatActors.map((actor) => (
          <Link
            key={actor.id}
            href={`/threat-actors?actor=${actor.id}`}
            className="block px-5 py-3.5 hover:bg-muted/30 transition-colors group focus:outline-none focus:bg-muted/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground">{actor.name}</span>
                  <Badge variant={categoryVariant[actor.category]}>{actor.category}</Badge>
                  {actor.trend === 'up' && <TrendingUp size={11} className="text-danger" />}
                </div>
                <p className="text-2xs text-muted-foreground mb-1.5">
                  {actor.aliases.join(' - ')} - Origin: {actor.origin}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {actor.ttps.slice(0, 3).map((technique) => (
                    <span
                      key={`${actor.id}-${technique}`}
                      className="text-2xs font-mono-data px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border"
                    >
                      {technique.split(' ')[0]}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold font-mono-data text-foreground">
                  {actor.iocCount.toLocaleString()}
                </p>
                <p className="text-2xs text-muted-foreground">IOCs</p>
                <p className="text-xs font-medium text-primary mt-1">
                  {actor.activeCampaigns} campaign{actor.activeCampaigns !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <p className="text-2xs text-muted-foreground mt-1.5 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-muted-foreground inline-block" />
              Targets: {actor.primaryTargets.join(', ')}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {actor.targetProfiles.slice(0, 3).map((target) => (
                <span
                  key={`${actor.id}-${target.sector}`}
                  className="text-2xs px-1.5 py-0.5 rounded bg-primary/8 text-primary border border-primary/15"
                >
                  {target.sector}
                </span>
              ))}
            </div>
            <p className="text-2xs text-muted-foreground mt-1.5 flex items-center gap-1">
              <MapPin size={11} />
              Regions: {actor.targetedRegions.join(', ')}
            </p>
          </Link>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-border">
        <Link
          href="/threat-actors"
          className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
        >
          View all threat actors <ChevronRight size={13} />
        </Link>
      </div>
    </div>
  );
}

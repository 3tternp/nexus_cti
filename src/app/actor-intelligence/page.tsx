'use client';

import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import ActorProfileCard from './components/ActorProfileCard';
import ActorDetailPanel from './components/ActorDetailPanel';
import ThreatRelationshipGraph from './components/ThreatRelationshipGraph';
import { threatActors } from './data/actorData';
import { Users, AlertTriangle, Target, Hash } from 'lucide-react';

export default function ActorIntelligencePage() {
  const [selectedActorId, setSelectedActorId] = useState<string>(threatActors?.[0]?.id);

  const selectedActor = threatActors?.find((a) => a?.id === selectedActorId) ?? threatActors?.[0];

  const totalIOCs = threatActors?.reduce((sum, a) => sum + a?.iocCount, 0);
  const totalCampaigns = threatActors?.reduce((sum, a) => sum + a?.campaigns?.length, 0);
  const activeCampaigns = threatActors?.reduce((sum, a) => sum + a?.activeCampaigns, 0);
  const nationStateCount = threatActors?.filter((a) => a?.sophistication === 'Nation-State')?.length;

  return (
    <AppLayout>
      <div className="flex flex-col h-full min-h-screen bg-background">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Users size={16} className="text-primary" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">Actor Intelligence</h1>
              <p className="text-2xs text-muted-foreground">Threat actor profiles, IOC linkage, campaigns & relationship mapping</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-2xs text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Live · Updated 2 min ago
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-4 gap-px bg-border border-b border-border flex-shrink-0">
          {[
            { label: 'Tracked Actors', value: threatActors?.length, icon: Users, color: 'text-primary' },
            { label: 'Nation-State', value: nationStateCount, icon: AlertTriangle, color: 'text-red-400' },
            { label: 'Active Campaigns', value: activeCampaigns, icon: Target, color: 'text-orange-400' },
            { label: 'Total IOCs', value: totalIOCs?.toLocaleString(), icon: Hash, color: 'text-blue-400' },
          ]?.map((stat) => (
            <div key={stat?.label} className="bg-card px-5 py-3 flex items-center gap-3">
              <stat.icon size={16} className={stat?.color} />
              <div>
                <p className="text-lg font-bold font-mono-data text-foreground leading-none">{stat?.value}</p>
                <p className="text-2xs text-muted-foreground mt-0.5">{stat?.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Actor profile list */}
          <div className="w-72 flex-shrink-0 border-r border-border overflow-y-auto bg-card/30">
            <div className="p-3 space-y-2">
              <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-3">
                {threatActors?.length} Tracked Actors
              </p>
              {threatActors?.map((actor) => (
                <ActorProfileCard
                  key={actor?.id}
                  actor={actor}
                  isSelected={selectedActorId === actor?.id}
                  onSelect={setSelectedActorId}
                />
              ))}
            </div>
          </div>

          {/* Center: Detail panel */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 min-w-0">
            <ActorDetailPanel actor={selectedActor} />
          </div>

          {/* Right: Graph */}
          <div className="w-[480px] flex-shrink-0 border-l border-border overflow-y-auto p-4 space-y-4 bg-card/10">
            <ThreatRelationshipGraph actorId={selectedActorId} />

            {/* Quick stats for selected actor */}
            <div className="card-elevated p-4">
              <h4 className="text-xs font-semibold text-foreground mb-3">Graph Summary</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-muted-foreground">Actor</span>
                  <span className="text-2xs font-semibold text-foreground">{selectedActor?.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-muted-foreground">Linked IOCs (shown)</span>
                  <span className="text-2xs font-mono-data text-blue-400">{Math.min(6, selectedActor?.linkedIOCs?.length)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-muted-foreground">Campaigns</span>
                  <span className="text-2xs font-mono-data text-orange-400">{selectedActor?.campaigns?.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-muted-foreground">Total Relationships</span>
                  <span className="text-2xs font-mono-data text-foreground">
                    {selectedActor?.campaigns?.length + Math.min(6, selectedActor?.linkedIOCs?.length) * 2}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="text-2xs text-muted-foreground">ATT&CK Group</span>
                  <span className="text-2xs font-mono-data text-primary font-semibold">{selectedActor?.attackGroup}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

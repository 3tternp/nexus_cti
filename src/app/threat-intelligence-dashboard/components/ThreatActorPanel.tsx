import React from 'react';
import { Users, TrendingUp, ChevronRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';

type ActorSophistication = 'Nation-State' | 'eCrime' | 'Hacktivist';

interface ThreatActor {
  id: string;
  name: string;
  aliases: string[];
  origin: string;
  sophistication: ActorSophistication;
  iocCount: number;
  activeCampaigns: number;
  targetSector: string;
  trend: 'up' | 'stable';
  attackGroups: string[];
}

const actors: ThreatActor[] = [
  {
    id: 'actor-apt29',
    name: 'APT29',
    aliases: ['Cozy Bear', 'Midnight Blizzard'],
    origin: 'Russia',
    sophistication: 'Nation-State',
    iocCount: 847,
    activeCampaigns: 3,
    targetSector: 'Government, Defense',
    trend: 'up',
    attackGroups: ['T1566', 'T1078', 'T1055'],
  },
  {
    id: 'actor-lazarus',
    name: 'Lazarus Group',
    aliases: ['Hidden Cobra', 'APT38'],
    origin: 'DPRK',
    sophistication: 'Nation-State',
    iocCount: 1203,
    activeCampaigns: 2,
    targetSector: 'Finance, Crypto',
    trend: 'up',
    attackGroups: ['T1190', 'T1027', 'T1486'],
  },
  {
    id: 'actor-ta453',
    name: 'TA453',
    aliases: ['Charming Kitten', 'APT42'],
    origin: 'Iran',
    sophistication: 'Nation-State',
    iocCount: 412,
    activeCampaigns: 1,
    targetSector: 'FinServ, Think Tanks',
    trend: 'up',
    attackGroups: ['T1566', 'T1598', 'T1539'],
  },
  {
    id: 'actor-lockbit',
    name: 'LockBit 4.0',
    aliases: ['ABCD', 'LockBit Black'],
    origin: 'Russia (eCrime)',
    sophistication: 'eCrime',
    iocCount: 2847,
    activeCampaigns: 4,
    targetSector: 'Healthcare, Manufacturing',
    trend: 'stable',
    attackGroups: ['T1486', 'T1490', 'T1489'],
  },
  {
    id: 'actor-killnet',
    name: 'KillNet',
    aliases: ['KillMilk'],
    origin: 'Russia',
    sophistication: 'Hacktivist',
    iocCount: 184,
    activeCampaigns: 1,
    targetSector: 'Critical Infrastructure',
    trend: 'stable',
    attackGroups: ['T1498', 'T1499'],
  },
];

const sophVariant: Record<ActorSophistication, 'danger' | 'warning' | 'info'> = {
  'Nation-State': 'danger',
  'eCrime': 'warning',
  'Hacktivist': 'info',
};

export default function ThreatActorPanel() {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Users size={15} className="text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Active Threat Actors</h3>
        </div>
        <span className="text-2xs text-muted-foreground">Targeting your sector · Last 30d</span>
      </div>
      <div className="divide-y divide-border/50">
        {actors.map((actor) => (
          <div key={actor.id} className="px-5 py-3.5 hover:bg-muted/30 transition-colors cursor-pointer group">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground">{actor.name}</span>
                  <Badge variant={sophVariant[actor.sophistication]}>{actor.sophistication}</Badge>
                  {actor.trend === 'up' && <TrendingUp size={11} className="text-danger" />}
                </div>
                <p className="text-2xs text-muted-foreground mb-1.5">
                  {actor.aliases.join(' · ')} · Origin: {actor.origin}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  {actor.attackGroups.map((tech) => (
                    <span key={`${actor.id}-${tech}`} className="text-2xs font-mono-data px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold font-mono-data text-foreground">{actor.iocCount.toLocaleString()}</p>
                <p className="text-2xs text-muted-foreground">IOCs</p>
                <p className="text-xs font-medium text-primary mt-1">{actor.activeCampaigns} campaign{actor.activeCampaigns !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <p className="text-2xs text-muted-foreground mt-1.5 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-muted-foreground inline-block" />
              Targets: {actor.targetSector}
            </p>
          </div>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-border">
        <button className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors font-medium">
          View all threat actors <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
import React from 'react';
import { AlertTriangle, Shield, Bug, Globe, Link2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Icon from '@/components/ui/AppIcon';


type Severity = 'danger' | 'warning' | 'info';

interface Alert {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
  time: string;
  tlp: 'tlp-red' | 'tlp-amber' | 'tlp-green';
  icon: React.ElementType;
}

const alerts: Alert[] = [
  {
    id: 'alert-001',
    severity: 'danger',
    title: 'Asset Match: C2 IP detected in network logs',
    detail: '45.33.32.156 (Lazarus Group C2) matched firewall egress — 3 internal hosts',
    time: '06:24:11',
    tlp: 'tlp-red',
    icon: Shield,
  },
  {
    id: 'alert-002',
    severity: 'danger',
    title: 'Critical CVE-2026-1337 — Active exploitation in the wild',
    detail: 'Apache HTTP Server 2.4.x — CVSS 9.8 — 14 IOCs corroborated across 4 feeds',
    time: '06:18:44',
    tlp: 'tlp-amber',
    icon: Bug,
  },
  {
    id: 'alert-003',
    severity: 'warning',
    title: 'MalwareBazaar feed unreachable — 2h 16m downtime',
    detail: 'HTTP 503 on all endpoints. Last successful fetch: 04:12:08 UTC. 18,432 IOCs stale.',
    time: '06:12:08',
    tlp: 'tlp-amber',
    icon: AlertTriangle,
  },
  {
    id: 'alert-004',
    severity: 'warning',
    title: 'High-confidence phishing cluster: 47 new domains',
    detail: 'Targeting FinServ sector — actor: TA453 (Charming Kitten) — credential harvesting kit',
    time: '05:58:33',
    tlp: 'tlp-amber',
    icon: Globe,
  },
  {
    id: 'alert-005',
    severity: 'info',
    title: 'New YARA rule ingested: Emotet Epoch 5 variant',
    detail: 'Source: Emerging Threats · Confidence 94 · Matches 3 hashes in local threat DB',
    time: '05:47:22',
    tlp: 'tlp-green',
    icon: Link2,
  },
  {
    id: 'alert-006',
    severity: 'info',
    title: 'TAXII push completed: 2,847 IOCs → SIEM endpoint',
    detail: 'Delivered to Splunk Enterprise via STIX 2.1 bundle · TLP:AMBER filtered',
    time: '05:30:00',
    tlp: 'tlp-green',
    icon: Link2,
  },
];

const severityBorder: Record<Severity, string> = {
  danger: 'border-l-danger',
  warning: 'border-l-warning',
  info: 'border-l-primary',
};

const severityIconBg: Record<Severity, string> = {
  danger: 'bg-danger/10 text-danger',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-primary/10 text-primary',
};

export default function AlertsFeed() {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <AlertTriangle size={15} className="text-danger" />
          <h3 className="text-sm font-semibold text-foreground">Recent Critical Alerts</h3>
        </div>
        <div className="flex items-center gap-1.5 text-2xs text-danger font-semibold">
          <span className="pulse-dot pulse-dot-red" />
          <span>2 unreviewed critical</span>
        </div>
      </div>
      <div className="divide-y divide-border/50">
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <div
              key={alert.id}
              className={`flex items-start gap-3 px-5 py-3.5 border-l-2 ${severityBorder[alert.severity]} hover:bg-muted/30 transition-colors cursor-pointer`}
            >
              <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${severityIconBg[alert.severity]}`}>
                <Icon size={13} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground leading-snug truncate">{alert.title}</p>
                  <Badge variant={alert.tlp} className="flex-shrink-0 text-2xs">{alert.tlp.replace('tlp-', 'TLP:').toUpperCase()}</Badge>
                </div>
                <p className="text-2xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">{alert.detail}</p>
              </div>
              <span className="text-2xs font-mono-data text-muted-foreground flex-shrink-0 mt-0.5">{alert.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
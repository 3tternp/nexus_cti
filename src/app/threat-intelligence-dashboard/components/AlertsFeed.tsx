import React from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { alertCounts, alerts, type AlertSeverity } from '@/lib/alerts';

const severityBorder: Record<AlertSeverity, string> = {
  danger: 'border-l-danger',
  warning: 'border-l-warning',
  info: 'border-l-primary',
};

const severityIconBg: Record<AlertSeverity, string> = {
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
          <span>{alertCounts.unreviewed} unreviewed</span>
        </div>
      </div>
      <div className="divide-y divide-border/50">
        {alerts.slice(0, 6).map((alert) => {
          const Icon = alert.icon;
          return (
            <Link
              key={alert.id}
              href={`/alerts?alert=${alert.id}`}
              className={`flex items-start gap-3 px-5 py-3.5 border-l-2 ${severityBorder[alert.severity]} hover:bg-muted/30 transition-colors cursor-pointer`}
            >
              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${severityIconBg[alert.severity]}`}
              >
                <Icon size={13} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground leading-snug truncate">
                    {alert.title}
                  </p>
                  <Badge variant={alert.tlp} className="flex-shrink-0 text-2xs">
                    {alert.tlp.replace('tlp-', 'TLP:').toUpperCase()}
                  </Badge>
                </div>
                <p className="text-2xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                  {alert.detail}
                </p>
              </div>
              <span className="text-2xs font-mono-data text-muted-foreground flex-shrink-0 mt-0.5">
                {alert.time}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

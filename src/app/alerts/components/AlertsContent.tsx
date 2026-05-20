'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Clock, Search, ShieldAlert } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import {
  alertCounts,
  alerts,
  type AlertSeverity,
  type AlertStatus,
  type SecurityAlert,
} from '@/lib/alerts';

const severityBadge = (severity: AlertSeverity) => {
  if (severity === 'danger') return 'danger' as const;
  if (severity === 'warning') return 'warning' as const;
  return 'info' as const;
};

const statusLabel: Record<AlertStatus, string> = {
  unreviewed: 'Unreviewed',
  triage: 'In triage',
  acknowledged: 'Acknowledged',
};

const statusIcon: Record<AlertStatus, React.ElementType> = {
  unreviewed: ShieldAlert,
  triage: Clock,
  acknowledged: CheckCircle2,
};

export default function AlertsContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') ?? '');
  const [status, setStatus] = useState<'all' | AlertStatus>(
    (searchParams.get('status') as AlertStatus | null) ?? 'all'
  );
  const [selectedId, setSelectedId] = useState(searchParams.get('alert') ?? alerts[0]?.id ?? '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((alert) => {
      const matchesStatus = status === 'all' || alert.status === status;
      const matchesQuery =
        !q ||
        alert.title.toLowerCase().includes(q) ||
        alert.detail.toLowerCase().includes(q) ||
        alert.source.toLowerCase().includes(q) ||
        alert.asset.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [query, status]);

  const selected = alerts.find((alert) => alert.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Alerts</h1>
            <p className="text-sm text-muted-foreground">
              Review active CTI, feed, and asset-match alerts
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Total', value: alertCounts.total, variant: 'default' as const },
              { label: 'Critical', value: alertCounts.critical, variant: 'danger' as const },
              { label: 'Unreviewed', value: alertCounts.unreviewed, variant: 'warning' as const },
            ].map((metric) => (
              <div
                key={metric.label}
                className="px-3 py-2 rounded-md bg-muted/40 border border-border min-w-24"
              >
                <p className="text-2xs text-muted-foreground uppercase tracking-wide">
                  {metric.label}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-lg font-bold font-mono-data text-foreground">
                    {metric.value}
                  </span>
                  <Badge variant={metric.variant}>{metric.label}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-3">
            <div className="card-elevated p-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search alerts, assets, sources..."
                    className="w-full pl-9 pr-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as 'all' | AlertStatus)}
                  className="px-3 py-2.5 bg-input border border-border rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="all">All</option>
                  <option value="unreviewed">Unreviewed</option>
                  <option value="triage">In triage</option>
                  <option value="acknowledged">Acknowledged</option>
                </select>
              </div>
            </div>

            <div className="card-elevated overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Queue
                </p>
                <span className="text-xs font-mono-data text-muted-foreground">
                  {filtered.length}
                </span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((alert) => (
                  <AlertQueueButton
                    key={alert.id}
                    alert={alert}
                    active={selected?.id === alert.id}
                    onClick={() => setSelectedId(alert.id)}
                  />
                ))}
                {filtered.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-foreground">No matching alerts</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Try another status or search.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2">
            <div className="card-elevated p-5 min-h-[520px]">
              {!selected ? (
                <div className="py-12 text-center">
                  <AlertTriangle size={22} className="text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-semibold text-foreground">Select an alert</p>
                </div>
              ) : (
                <AlertDetail alert={selected} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AlertQueueButton({
  alert,
  active,
  onClick,
}: {
  alert: SecurityAlert;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = alert.icon;
  const StatusIcon = statusIcon[alert.status];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-4 py-3 hover:bg-muted/30 transition-colors ${active ? 'bg-primary/8' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-muted border border-border flex items-center justify-center flex-shrink-0">
            <Icon
              size={15}
              className={
                alert.severity === 'danger'
                  ? 'text-danger'
                  : alert.severity === 'warning'
                    ? 'text-warning'
                    : 'text-primary'
              }
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{alert.title}</p>
            <p className="text-xs text-muted-foreground truncate">{alert.asset}</p>
          </div>
        </div>
        <Badge variant={severityBadge(alert.severity)}>{alert.severity}</Badge>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <StatusIcon size={12} />
          {statusLabel[alert.status]}
        </span>
        <span className="font-mono-data">{alert.time}</span>
      </div>
    </button>
  );
}

function AlertDetail({ alert }: { alert: SecurityAlert }) {
  const Icon = alert.icon;
  const StatusIcon = statusIcon[alert.status];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-md bg-muted border border-border flex items-center justify-center flex-shrink-0">
            <Icon
              size={18}
              className={
                alert.severity === 'danger'
                  ? 'text-danger'
                  : alert.severity === 'warning'
                    ? 'text-warning'
                    : 'text-primary'
              }
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-foreground">{alert.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{alert.source}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={alert.tlp}>{alert.tlp.replace('tlp-', 'TLP:').toUpperCase()}</Badge>
          <Badge variant={severityBadge(alert.severity)}>{alert.severity}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-muted/30 border border-border">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Status
          </p>
          <p className="mt-2 text-sm text-foreground flex items-center gap-2">
            <StatusIcon size={14} />
            {statusLabel[alert.status]}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-muted/30 border border-border">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Owner
          </p>
          <p className="mt-2 text-sm text-foreground">{alert.owner}</p>
        </div>
        <div className="p-4 rounded-lg bg-muted/30 border border-border">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Observed
          </p>
          <p className="mt-2 text-sm font-mono-data text-foreground">{alert.time}</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
          Details
        </p>
        <p className="text-sm text-foreground leading-relaxed">{alert.detail}</p>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
          Affected Asset
        </p>
        <div className="rounded-lg bg-muted/30 border border-border px-4 py-3 font-mono-data text-sm text-foreground break-all">
          {alert.asset}
        </div>
      </div>
    </div>
  );
}

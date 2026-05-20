'use client';

import React, { useState } from 'react';
import {
  X,
  Globe,
  Search,
  Server,
  ShieldCheck,
  FileCode,
  Copy,
  Check,
  ExternalLink,
  Tag,
  Clock,
  Activity,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { IOCRecord, TLPLevel, DecayState } from './iocMockData';
import Icon from '@/components/ui/AppIcon';

interface IOCDetailPanelProps {
  ioc: IOCRecord;
  allIOCs?: IOCRecord[];
  onClose: () => void;
  onSelectRelated?: (id: string) => void;
  onFilterTag?: (tag: string) => void;
}

const tlpBadgeVariant = (tlp: TLPLevel) => {
  const map: Record<TLPLevel, 'tlp-white' | 'tlp-green' | 'tlp-amber' | 'tlp-red'> = {
    WHITE: 'tlp-white',
    GREEN: 'tlp-green',
    AMBER: 'tlp-amber',
    RED: 'tlp-red',
  };
  return map[tlp];
};

const decayBadgeVariant = (state: DecayState) => {
  const map: Record<DecayState, 'active' | 'aging' | 'expired' | 'archived'> = {
    ACTIVE: 'active',
    AGING: 'aging',
    EXPIRED: 'expired',
    ARCHIVED: 'archived',
  };
  return map[state];
};

const pivotActions = [
  {
    id: 'pivot-whois',
    icon: Globe,
    label: 'WHOIS Lookup',
    desc: 'Registration & ownership history',
    mode: 'whois',
  },
  {
    id: 'pivot-pdns',
    icon: Search,
    label: 'Passive DNS',
    desc: 'Historical DNS resolutions',
    mode: 'pdns',
  },
  {
    id: 'pivot-shodan',
    icon: Server,
    label: 'Shodan Host',
    desc: 'Open ports, banners, vulns',
    mode: 'shodan',
  },
  {
    id: 'pivot-vt',
    icon: ShieldCheck,
    label: 'VirusTotal',
    desc: 'Multi-engine detection ratio',
    mode: 'vt',
  },
  {
    id: 'pivot-stix',
    icon: FileCode,
    label: 'Export STIX 2.1',
    desc: 'Download as STIX bundle',
    mode: 'stix',
  },
] as const;

interface SectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Section({ title, children, defaultOpen = true }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors"
      >
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          {title}
        </span>
        {open ? (
          <ChevronUp size={12} className="text-muted-foreground" />
        ) : (
          <ChevronDown size={12} className="text-muted-foreground" />
        )}
      </button>
      {open && <div className="px-4 pb-3">{children}</div>}
    </div>
  );
}

function CopyableValue({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="flex items-start justify-between gap-2 py-1.5">
      <div className="min-w-0 flex-1">
        <p className="text-2xs text-muted-foreground mb-0.5">{label}</p>
        <p className="text-xs font-mono-data text-foreground break-all leading-relaxed">{value}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0 mt-3"
        aria-label={`Copy ${label}`}
      >
        {copied ? <Check size={11} className="text-success" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

export default function IOCDetailPanel({
  ioc,
  allIOCs = [],
  onClose,
  onSelectRelated,
  onFilterTag,
}: IOCDetailPanelProps) {
  const confidenceColor =
    ioc.confidence >= 80
      ? 'text-danger'
      : ioc.confidence >= 60
        ? 'text-warning'
        : 'text-muted-foreground';
  const [pivotResult, setPivotResult] = useState<string | null>(null);
  const relatedRecords = ioc.relatedIOCs
    .map((id) => allIOCs.find((candidate) => candidate.id === id))
    .filter(Boolean) as IOCRecord[];

  const runPivot = (mode: (typeof pivotActions)[number]['mode']) => {
    const resultMap: Record<typeof mode, string> = {
      whois: `${ioc.whoisRegistrar !== '—' ? ioc.whoisRegistrar : 'No registrar data'} · ${ioc.country !== '—' ? ioc.country : 'global/unknown'} · last updated ${ioc.lastSeen.slice(0, 10)}`,
      pdns: relatedRecords.length
        ? `Linked to ${relatedRecords.map((record) => record.value).join(', ')}`
        : `No passive DNS neighbors recorded for ${ioc.value}.`,
      shodan:
        ioc.asn !== '—'
          ? `${ioc.asn} · observed services: 80/tcp, 443/tcp`
          : 'No Shodan host profile for this indicator type.',
      vt: `${ioc.detectionRatio} detections · confidence ${ioc.confidence}/100`,
      stix: `STIX indicator prepared: indicator--${ioc.id}`,
    };
    setPivotResult(resultMap[mode]);
  };

  return (
    <div className="card-elevated overflow-hidden slide-in-right h-fit sticky top-6">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-primary px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 font-mono-data flex-shrink-0">
            {ioc.type}
          </span>
          <h3 className="text-xs font-semibold text-foreground truncate">IOC Detail</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
          aria-label="Close detail panel"
        >
          <X size={13} />
        </button>
      </div>

      {/* IOC Value hero */}
      <div className="px-4 py-4 border-b border-border bg-muted/10">
        <p className="ioc-value text-foreground break-all text-xs leading-relaxed mb-3">
          {ioc.value}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={tlpBadgeVariant(ioc.tlp)}>TLP:{ioc.tlp}</Badge>
          <Badge variant={decayBadgeVariant(ioc.decayState)} dot>
            {ioc.decayState}
          </Badge>
          <span className={`text-sm font-bold font-mono-data ${confidenceColor}`}>
            {ioc.confidence}
          </span>
          <span className="text-2xs text-muted-foreground">/ 100 confidence</span>
        </div>
      </div>

      <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
        {/* Confidence bar */}
        <div className="px-4 py-3 border-b border-border">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-2xs text-muted-foreground uppercase tracking-wide font-semibold">
              Composite Score
            </span>
            <span className={`text-xs font-bold font-mono-data ${confidenceColor}`}>
              {ioc.confidence}/100
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${ioc.confidence >= 80 ? 'bg-danger' : ioc.confidence >= 60 ? 'bg-warning' : 'bg-muted-foreground'}`}
              style={{ width: `${ioc.confidence}%` }}
            />
          </div>
          <div className="flex justify-between text-2xs text-muted-foreground mt-1">
            <span>Recency + Source Count + Detection Ratio + Context</span>
          </div>
        </div>

        {/* Overview */}
        <Section title="Overview">
          <div className="space-y-0.5">
            {[
              { id: 'ov-actor', label: 'Threat Actor', value: ioc.actor },
              { id: 'ov-feed', label: 'Source Feed', value: ioc.feedSource },
              {
                id: 'ov-first',
                label: 'First Seen',
                value: ioc.firstSeen.slice(0, 16).replace('T', ' ') + ' UTC',
              },
              {
                id: 'ov-last',
                label: 'Last Seen',
                value: ioc.lastSeen.slice(0, 16).replace('T', ' ') + ' UTC',
              },
              { id: 'ov-kc', label: 'Kill Chain Phase', value: ioc.killChainPhase },
              { id: 'ov-detect', label: 'Detection Ratio', value: ioc.detectionRatio },
            ].map((row) => (
              <div key={row.id} className="flex items-start justify-between py-1.5">
                <span className="text-2xs text-muted-foreground w-32 flex-shrink-0">
                  {row.label}
                </span>
                <span className="text-xs text-foreground font-medium text-right font-mono-data">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </Section>

        {/* ATT&CK */}
        <Section title="MITRE ATT&CK">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-2xs font-mono-data px-2 py-1 rounded bg-muted border border-border text-primary font-semibold">
                {ioc.attackTechnique.split(' — ')[0]}
              </span>
              <span className="text-xs text-muted-foreground">
                {ioc.attackTechnique.split(' — ')[1]}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <Activity size={11} className="text-muted-foreground" />
              <span className="text-2xs text-muted-foreground">
                {ioc.killChainPhase} · Lockheed Martin Kill Chain
              </span>
            </div>
          </div>
        </Section>

        {/* Context */}
        <Section title="Context">
          <p className="text-xs text-muted-foreground leading-relaxed">{ioc.description}</p>
          {ioc.country !== '—' && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              <Globe size={11} className="text-muted-foreground" />
              <span className="text-muted-foreground">Country: </span>
              <span className="font-semibold text-foreground font-mono-data">{ioc.country}</span>
              {ioc.asn !== '—' && (
                <>
                  <span className="text-muted-foreground">· ASN: </span>
                  <span className="font-mono-data text-foreground">{ioc.asn}</span>
                </>
              )}
            </div>
          )}
          {ioc.whoisRegistrar !== '—' && (
            <div className="mt-1 flex items-center gap-2 text-xs">
              <Globe size={11} className="text-muted-foreground" />
              <span className="text-muted-foreground">Registrar: </span>
              <span className="font-semibold text-foreground">{ioc.whoisRegistrar}</span>
            </div>
          )}
        </Section>

        {/* IOC Value (copyable) */}
        <Section title="Raw Indicator">
          <CopyableValue value={ioc.value} label="IOC Value" />
          {ioc.sslFingerprint !== '—' && (
            <CopyableValue value={ioc.sslFingerprint} label="SSL / JA3 Fingerprint" />
          )}
        </Section>

        {/* Tags */}
        <Section title="Tags">
          <div className="flex flex-wrap gap-1.5">
            {ioc.tags.map((tag) => (
              <button
                type="button"
                onClick={() => onFilterTag?.(tag)}
                key={`tag-${ioc.id}-${tag}`}
                className="inline-flex items-center gap-1 text-2xs px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors cursor-pointer"
              >
                <Tag size={9} />
                {tag}
              </button>
            ))}
          </div>
        </Section>

        {/* Related IOCs */}
        {ioc.relatedIOCs.length > 0 && (
          <Section title="Related IOCs" defaultOpen={false}>
            <div className="space-y-1.5">
              {ioc.relatedIOCs.map((relId) => {
                const related = allIOCs.find((record) => record.id === relId);
                return (
                  <button
                    key={`rel-${ioc.id}-${relId}`}
                    type="button"
                    onClick={() => onSelectRelated?.(relId)}
                    className="w-full flex items-center justify-between p-2 rounded-md bg-muted/50 hover:bg-muted transition-colors text-left"
                  >
                    <span className="text-xs font-mono-data text-muted-foreground">
                      {related ? `${related.type} · ${related.value}` : relId}
                    </span>
                    <ExternalLink size={10} className="text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {/* Pivot Actions */}
        <Section title="Pivot & Enrich">
          <div className="space-y-1.5">
            {pivotActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => runPivot(action.mode)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-md bg-muted/50 hover:bg-muted border border-border hover:border-primary/40 transition-all text-left group"
                >
                  <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <Icon size={13} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground">{action.label}</p>
                    <p className="text-2xs text-muted-foreground">{action.desc}</p>
                  </div>
                  <ExternalLink
                    size={11}
                    className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0"
                  />
                </button>
              );
            })}
            {pivotResult && (
              <div className="p-2.5 rounded-md bg-primary/8 border border-primary/15 text-xs text-foreground leading-relaxed">
                {pivotResult}
              </div>
            )}
          </div>
        </Section>

        {/* Decay Timeline */}
        <Section title="Decay Timeline" defaultOpen={false}>
          <div className="space-y-2">
            {[
              {
                id: `dt-ingested-${ioc.id}`,
                label: 'Ingested',
                time: ioc.firstSeen.slice(0, 10),
                color: 'bg-success',
                done: true,
              },
              {
                id: `dt-active-${ioc.id}`,
                label: 'ACTIVE',
                time: ioc.firstSeen.slice(0, 10),
                color: 'bg-success',
                done: true,
              },
              {
                id: `dt-aging-${ioc.id}`,
                label: 'AGING threshold',
                time: 'Decay score < 60',
                color: 'bg-warning',
                done: ioc.decayState !== 'ACTIVE',
              },
              {
                id: `dt-expired-${ioc.id}`,
                label: 'EXPIRED',
                time: 'Decay score < 20',
                color: 'bg-danger',
                done: ioc.decayState === 'EXPIRED' || ioc.decayState === 'ARCHIVED',
              },
              {
                id: `dt-archived-${ioc.id}`,
                label: 'ARCHIVED',
                time: 'Manual or auto-archive',
                color: 'bg-muted-foreground',
                done: ioc.decayState === 'ARCHIVED',
              },
            ].map((step) => (
              <div key={step.id} className="flex items-center gap-3">
                <div
                  className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${step.done ? step.color : 'bg-muted border border-border'}`}
                />
                <div className="flex-1">
                  <span
                    className={`text-xs font-medium ${step.done ? 'text-foreground' : 'text-muted-foreground'}`}
                  >
                    {step.label}
                  </span>
                </div>
                <span className="text-2xs font-mono-data text-muted-foreground">{step.time}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 p-2.5 rounded-md bg-muted/50 border border-border">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock size={11} className="text-muted-foreground" />
              <span className="text-2xs text-muted-foreground font-semibold uppercase tracking-wide">
                Decay Formula
              </span>
            </div>
            <p className="text-2xs font-mono-data text-primary">score = S₀ × e^(−λt)</p>
            <p className="text-2xs text-muted-foreground mt-0.5">
              λ = decay rate · t = days since last seen · S₀ = initial confidence
            </p>
          </div>
        </Section>
      </div>
    </div>
  );
}

import { AlertTriangle, Bug, Globe, Link2, Radio, Shield } from 'lucide-react';
import type { ElementType } from 'react';

export type AlertSeverity = 'danger' | 'warning' | 'info';

export type AlertStatus = 'unreviewed' | 'triage' | 'acknowledged';

export interface SecurityAlert {
  id: string;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  detail: string;
  source: string;
  time: string;
  asset: string;
  owner: string;
  tlp: 'tlp-red' | 'tlp-amber' | 'tlp-green';
  icon: ElementType;
}

export const alerts: SecurityAlert[] = [
  {
    id: 'alert-001',
    severity: 'danger',
    status: 'unreviewed',
    title: 'Asset Match: C2 IP detected in network logs',
    detail: '45.33.32.156 (Lazarus Group C2) matched firewall egress - 3 internal hosts.',
    source: 'Firewall egress correlation',
    time: '06:24:11',
    asset: 'FIN-WKS-113, FIN-WKS-207, VPN-GW-02',
    owner: 'SOC Triage',
    tlp: 'tlp-red',
    icon: Shield,
  },
  {
    id: 'alert-002',
    severity: 'danger',
    status: 'unreviewed',
    title: 'Critical CVE-2026-1337 - Active exploitation in the wild',
    detail: 'Apache HTTP Server 2.4.x - CVSS 9.8 - 14 IOCs corroborated across 4 feeds.',
    source: 'CISA KEV + ThreatFox',
    time: '06:18:44',
    asset: 'DMZ-WEB-04',
    owner: 'Vulnerability Response',
    tlp: 'tlp-amber',
    icon: Bug,
  },
  {
    id: 'alert-003',
    severity: 'warning',
    status: 'triage',
    title: 'MalwareBazaar feed unreachable - 2h 16m downtime',
    detail: 'HTTP 503 on all endpoints. Last successful fetch: 04:12:08 UTC. 18,432 IOCs stale.',
    source: 'Feed Manager',
    time: '06:12:08',
    asset: 'Threat feed pipeline',
    owner: 'CTI Platform',
    tlp: 'tlp-amber',
    icon: AlertTriangle,
  },
  {
    id: 'alert-004',
    severity: 'warning',
    status: 'triage',
    title: 'High-confidence phishing cluster: 47 new domains',
    detail:
      'Targeting financial services sector - actor: TA453 (Charming Kitten) - credential harvesting kit.',
    source: 'DomainTools + OTX',
    time: '05:58:33',
    asset: 'Financial services watchlist',
    owner: 'Brand Protection',
    tlp: 'tlp-amber',
    icon: Globe,
  },
  {
    id: 'alert-005',
    severity: 'info',
    status: 'acknowledged',
    title: 'New YARA rule ingested: Emotet Epoch 5 variant',
    detail: 'Source: Emerging Threats - Confidence 94 - Matches 3 hashes in local threat DB.',
    source: 'Emerging Threats',
    time: '05:47:22',
    asset: 'YARA rule library',
    owner: 'Detection Engineering',
    tlp: 'tlp-green',
    icon: Link2,
  },
  {
    id: 'alert-006',
    severity: 'info',
    status: 'acknowledged',
    title: 'TAXII push completed: 2,847 IOCs to SIEM endpoint',
    detail: 'Delivered to Splunk Enterprise via STIX 2.1 bundle - TLP:AMBER filtered.',
    source: 'Dissemination',
    time: '05:30:00',
    asset: 'Splunk Enterprise',
    owner: 'SIEM Operations',
    tlp: 'tlp-green',
    icon: Link2,
  },
  {
    id: 'alert-007',
    severity: 'danger',
    status: 'unreviewed',
    title: 'Power sector watchlist match: Oxide Hydra infrastructure',
    detail: 'VPN renewal domain resolved from a power-sector subnet during a privileged session.',
    source: 'DNS telemetry',
    time: '05:22:16',
    asset: 'PWR-VPN-EDGE-01',
    owner: 'Critical Infrastructure Desk',
    tlp: 'tlp-red',
    icon: Radio,
  },
  {
    id: 'alert-008',
    severity: 'warning',
    status: 'triage',
    title: 'Healthcare ransomware staging indicators observed',
    detail: 'LockBit 4.0 hash and restore portal domain matched on two hospital workstations.',
    source: 'EDR enrichment',
    time: '05:16:51',
    asset: 'HLTH-WKS-088, HLTH-WKS-144',
    owner: 'Endpoint Response',
    tlp: 'tlp-amber',
    icon: Shield,
  },
  {
    id: 'alert-009',
    severity: 'warning',
    status: 'triage',
    title: 'New government-sector DDoS chatter detected',
    detail: 'KillNet-aligned channels mention two public services in the regional watchlist.',
    source: 'OSINT monitor',
    time: '05:03:29',
    asset: 'Public services watchlist',
    owner: 'Threat Monitoring',
    tlp: 'tlp-amber',
    icon: Globe,
  },
  {
    id: 'alert-010',
    severity: 'info',
    status: 'acknowledged',
    title: 'IOC decay policy archived 1,204 expired URLs',
    detail: 'URL indicators older than 14 days with no corroboration were moved to archived state.',
    source: 'IOC decay engine',
    time: '04:42:10',
    asset: 'IOC repository',
    owner: 'CTI Platform',
    tlp: 'tlp-green',
    icon: Link2,
  },
  {
    id: 'alert-011',
    severity: 'warning',
    status: 'triage',
    title: 'Retail checkout skimmer pattern matched',
    detail: 'Ember Fox JavaScript loader detected in a third-party analytics chain.',
    source: 'Web telemetry',
    time: '04:31:55',
    asset: 'Retail checkout monitor',
    owner: 'Fraud Response',
    tlp: 'tlp-amber',
    icon: Bug,
  },
  {
    id: 'alert-012',
    severity: 'info',
    status: 'acknowledged',
    title: 'Daily executive threat brief generated',
    detail: 'Brief includes actor movement, high-confidence IOCs, and sector exposure changes.',
    source: 'Reports',
    time: '04:15:00',
    asset: 'Executive brief',
    owner: 'CTI Reporting',
    tlp: 'tlp-green',
    icon: Link2,
  },
];

export const alertCounts = {
  total: alerts.length,
  critical: alerts.filter((alert) => alert.severity === 'danger').length,
  unreviewed: alerts.filter((alert) => alert.status === 'unreviewed').length,
};

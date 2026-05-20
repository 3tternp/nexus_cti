import React from 'react';
import Link from 'next/link';
import { Radio, ExternalLink } from 'lucide-react';
import Badge from '@/components/ui/Badge';

type FeedStatus = 'healthy' | 'degraded' | 'error' | 'paused';

interface Feed {
  id: string;
  name: string;
  type: string;
  status: FeedStatus;
  iocCount: number;
  lastFetch: string;
  interval: string;
  errorRate: string;
  lastIOC: string;
}

const feeds: Feed[] = [
  {
    id: 'feed-otx',
    name: 'AlienVault OTX',
    type: 'STIX/TAXII',
    status: 'healthy',
    iocCount: 842304,
    lastFetch: '06:28:12',
    interval: '15m',
    errorRate: '0.01%',
    lastIOC: 'IPv4 · 45.33.32.156',
  },
  {
    id: 'feed-threatfox',
    name: 'ThreatFox',
    type: 'JSON API',
    status: 'healthy',
    iocCount: 318402,
    lastFetch: '06:25:44',
    interval: '30m',
    errorRate: '0.00%',
    lastIOC: 'Hash · SHA256 · 3d9c...',
  },
  {
    id: 'feed-urlhaus',
    name: 'URLhaus',
    type: 'CSV',
    status: 'healthy',
    iocCount: 203847,
    lastFetch: '06:20:01',
    interval: '1h',
    errorRate: '0.03%',
    lastIOC: 'URL · http://mal.ru/...',
  },
  {
    id: 'feed-cisa-kev',
    name: 'CISA KEV',
    type: 'JSON',
    status: 'healthy',
    iocCount: 1247,
    lastFetch: '06:00:00',
    interval: '24h',
    errorRate: '0.00%',
    lastIOC: 'CVE-2026-1337',
  },
  {
    id: 'feed-virustotal',
    name: 'VirusTotal',
    type: 'REST API',
    status: 'degraded',
    iocCount: 124806,
    lastFetch: '05:48:32',
    interval: '15m',
    errorRate: '12.4%',
    lastIOC: 'Hash · MD5 · a4f2...',
  },
  {
    id: 'feed-abuseipdb',
    name: 'AbuseIPDB',
    type: 'REST API',
    status: 'degraded',
    iocCount: 98432,
    lastFetch: '05:31:14',
    interval: '30m',
    errorRate: '8.7%',
    lastIOC: 'IPv4 · 185.220.101.47',
  },
  {
    id: 'feed-mbazaar',
    name: 'MalwareBazaar',
    type: 'JSON API',
    status: 'error',
    iocCount: 0,
    lastFetch: '04:12:08',
    interval: '1h',
    errorRate: '100%',
    lastIOC: '— fetch failed',
  },
  {
    id: 'feed-phishtank',
    name: 'PhishTank',
    type: 'CSV',
    status: 'healthy',
    iocCount: 43218,
    lastFetch: '06:15:22',
    interval: '2h',
    errorRate: '0.00%',
    lastIOC: 'URL · http://phish.tk/...',
  },
];

export default function FeedHealthTable() {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Radio size={15} className="text-muted-foreground" />
          <h3 className="text-sm font-semibold text-foreground">Feed Health Monitor</h3>
        </div>
        <div className="flex items-center gap-3 text-2xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Healthy (9)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-warning" />
            <span>Degraded (2)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-danger" />
            <span>Error (1)</span>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table" aria-label="Feed health status">
          <thead>
            <tr className="border-b border-border">
              {[
                'Feed Source',
                'Type',
                'Status',
                'IOC Count',
                'Last Fetch',
                'Interval',
                'Error Rate',
                'Last IOC',
              ].map((col) => (
                <th
                  key={`fh-col-${col}`}
                  className="px-4 py-2.5 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {feeds.map((feed, i) => (
              <tr
                key={feed.id}
                className={`border-b border-border/50 hover:bg-muted/40 transition-colors ${i % 2 === 0 ? '' : 'bg-muted/20'} ${feed.status === 'error' ? 'bg-danger/5' : ''}`}
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/feed-manager?search=${encodeURIComponent(feed.name)}`}
                    className="flex items-center gap-2 focus:outline-none focus:text-primary"
                  >
                    <span
                      className={`pulse-dot ${feed.status === 'healthy' ? 'pulse-dot-green' : feed.status === 'error' ? 'pulse-dot-red' : 'pulse-dot-amber'}`}
                    />
                    <span className="font-medium text-foreground text-xs">{feed.name}</span>
                    <ExternalLink size={10} className="text-muted-foreground" />
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="text-2xs font-mono-data text-muted-foreground">{feed.type}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={feed.status} dot>
                    {feed.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-semibold font-mono-data ${feed.status === 'error' ? 'text-danger' : 'text-foreground'}`}
                  >
                    {feed.iocCount === 0 ? '—' : feed.iocCount.toLocaleString()}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-mono-data ${feed.status === 'error' ? 'text-danger' : 'text-muted-foreground'}`}
                  >
                    {feed.lastFetch}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono-data text-muted-foreground">
                    {feed.interval}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-semibold font-mono-data ${
                      parseFloat(feed.errorRate) > 10
                        ? 'text-danger'
                        : parseFloat(feed.errorRate) > 1
                          ? 'text-warning'
                          : 'text-success'
                    }`}
                  >
                    {feed.errorRate}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-2xs font-mono-data text-muted-foreground truncate max-w-[160px] block">
                    {feed.lastIOC}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

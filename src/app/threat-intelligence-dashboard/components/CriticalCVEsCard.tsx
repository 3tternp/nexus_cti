import React from 'react';
import Link from 'next/link';
import { Bug, ExternalLink } from 'lucide-react';
import Badge from '@/components/ui/Badge';

const criticalCVEs = [
  {
    id: 'cve-001',
    cve: 'CVE-2026-1337',
    cvss: 9.8,
    product: 'Apache HTTP Server 2.4.x',
    status: 'active' as const,
  },
  {
    id: 'cve-002',
    cve: 'CVE-2025-44228',
    cvss: 10.0,
    product: 'Log4j 2.x (re-exploit variant)',
    status: 'active' as const,
  },
  {
    id: 'cve-003',
    cve: 'CVE-2026-0472',
    cvss: 9.1,
    product: 'OpenSSL 3.0.x–3.1.x',
    status: 'aging' as const,
  },
];

export default function CriticalCVEsCard() {
  return (
    <div className="card-elevated p-5 h-full border-danger/20">
      <div className="absolute inset-0 bg-danger/3 rounded-md pointer-events-none" />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bug size={15} className="text-danger" />
            <p className="text-sm font-semibold text-foreground">Critical CVEs Active</p>
          </div>
          <span className="text-2xl font-bold text-danger font-mono-data">3</span>
        </div>
        <div className="space-y-2">
          {criticalCVEs.map((cve) => (
            <Link
              key={cve.id}
              href={`/ioc-explorer?search=${encodeURIComponent(cve.cve)}&types=CVE`}
              className="flex items-center gap-3 p-2.5 rounded-md bg-muted/50 hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-danger font-mono-data">
                    {cve.cve}
                  </span>
                  <span className="text-2xs font-bold text-warning font-mono-data">
                    CVSS {cve.cvss}
                  </span>
                </div>
                <p className="text-2xs text-muted-foreground truncate mt-0.5">{cve.product}</p>
              </div>
              <Badge variant={cve.status} dot>
                {cve.status}
              </Badge>
              <ExternalLink size={11} className="text-muted-foreground flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

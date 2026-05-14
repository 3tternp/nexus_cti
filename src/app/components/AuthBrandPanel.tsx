import React from 'react';
import { Shield, Zap, Globe, Activity, Lock } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import Icon from '@/components/ui/AppIcon';


const features = [
  { id: 'feat-ingest', icon: Zap, label: 'Multi-source IOC Ingestion', desc: '12+ threat feeds — OTX, ThreatFox, CISA KEV, VirusTotal' },
  { id: 'feat-decay', icon: Activity, label: 'Automated IOC Decay Engine', desc: 'Exponential decay scoring with configurable half-life per type' },
  { id: 'feat-taxii', icon: Globe, label: 'TAXII 2.1 / STIX 2.1 Native', desc: 'Standards-compliant dissemination to SIEM, SOAR, and MISP' },
  { id: 'feat-rbac', icon: Lock, label: 'RBAC + Multi-tenant Workspaces', desc: 'TLP enforcement, API key ACL, TOTP 2FA for all users' },
];

export default function AuthBrandPanel() {
  return (
    <div className="hidden lg:flex flex-col w-[52%] relative overflow-hidden threat-panel-bg border-r border-border">
      {/* Grid background */}
      <div className="absolute inset-0 grid-bg opacity-60" />
      {/* Scan line effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="scan-line absolute inset-x-0 h-32 pointer-events-none" />
      </div>
      {/* Content */}
      <div className="relative z-10 flex flex-col h-full p-10">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <AppLogo size={40} />
          <div>
            <span className="font-semibold text-lg text-foreground tracking-tight">NEXUS-CTI</span>
            <p className="text-xs text-muted-foreground">Unified Threat Intelligence Operations</p>
          </div>
        </div>

        {/* Hero */}
        <div className="flex-1 flex flex-col justify-center mt-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium w-fit mb-6">
            <span className="pulse-dot pulse-dot-green" />
            Platform v3.4.1 — All systems operational
          </div>

          <h1 className="text-4xl font-bold text-foreground leading-tight mb-4">
            Intelligence-Driven
            <br />
            <span className="text-gradient-cyan">Threat Operations</span>
          </h1>

          <p className="text-secondary-foreground text-base leading-relaxed max-w-md mb-10">
            Ingest, normalize, score, and disseminate IOCs across your entire security stack.
            Built for SOC analysts who need answers in seconds — not hours.
          </p>

          {/* Stats strip */}
          <div className="grid grid-cols-3 gap-4 mb-10">
            {[
              { id: 'stat-iocs', value: '4.2M+', label: 'Active IOCs' },
              { id: 'stat-feeds', value: '12', label: 'Feed Sources' },
              { id: 'stat-uptime', value: '99.97%', label: 'Platform Uptime' },
            ]?.map((stat) => (
              <div key={stat?.id} className="text-center p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-xl font-bold text-primary font-mono-data">{stat?.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{stat?.label}</p>
              </div>
            ))}
          </div>

          {/* Feature list */}
          <div className="space-y-3">
            {features?.map((feat) => {
              const Icon = feat?.icon;
              return (
                <div key={feat?.id} className="flex items-start gap-3 p-3 rounded-lg bg-card/60 border border-border/60">
                  <div className="w-8 h-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{feat?.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{feat?.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-border/50">
          <p className="text-xs text-muted-foreground">© 2026 NEXUS Security, Inc.</p>
          <div className="flex items-center gap-1.5">
            <Shield size={12} className="text-success" />
            <span className="text-xs text-success font-medium">SOC 2 Type II Certified</span>
          </div>
        </div>
      </div>
    </div>
  );
}
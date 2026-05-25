'use client';

import React, { useState } from 'react';
import { Search, MessageSquare, Bell, Database, Eye } from 'lucide-react';
import DarkwebStatsBar from './DarkwebStatsBar';
import CredentialSearchPanel from './CredentialSearchPanel';
import TelegramIntelPanel from './TelegramIntelPanel';
import MonitoringRulesPanel from './MonitoringRulesPanel';
import IntelSourcesPanel from './IntelSourcesPanel';
import AllLeaksPanel from './AllLeaksPanel';

type Tab = 'search' | 'all_leaks' | 'telegram' | 'rules' | 'sources';

interface TabDef {
  id: Tab;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const tabs: TabDef[] = [
  { id: 'search', label: 'Credential Search', icon: Search },
  { id: 'all_leaks', label: 'All Leaks', icon: Eye, badge: 12 },
  { id: 'telegram', label: 'Telegram Intel', icon: MessageSquare, badge: 5 },
  { id: 'rules', label: 'Monitoring Rules', icon: Bell, badge: 4 },
  { id: 'sources', label: 'Intel Sources', icon: Database },
];

export default function DarkwebMonitoringContent() {
  const [activeTab, setActiveTab] = useState<Tab>('search');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-danger/10 border border-danger/30 flex items-center justify-center">
            <Eye size={16} className="text-danger" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Dark Web Monitoring</h1>
            <p className="text-xs text-muted-foreground">
              Search leaked credentials, monitor threat actors &amp; Telegram channels in real-time
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-2xs font-medium text-success bg-success/10 border border-success/30 px-2 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              Live Monitoring
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <DarkwebStatsBar />

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all -mb-px ${
                active
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              }`}
            >
              <Icon size={14} />
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  className={`text-2xs font-semibold px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'search' && <CredentialSearchPanel />}
      {activeTab === 'all_leaks' && <AllLeaksPanel />}
      {activeTab === 'telegram' && <TelegramIntelPanel />}
      {activeTab === 'rules' && <MonitoringRulesPanel />}
      {activeTab === 'sources' && <IntelSourcesPanel />}
    </div>
  );
}

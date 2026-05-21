import React from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardHeader from './components/DashboardHeader';
import MetricsBentoGrid from './components/MetricsBentoGrid';
import DashboardChartsRow from './components/DashboardChartsRow';
import FeedHealthTable from './components/FeedHealthTable';
import ThreatActorPanel from './components/ThreatActorPanel';
import AlertsFeed from './components/AlertsFeed';
import DecayStatusPanel from './components/DecayStatusPanel';

export default function ThreatIntelDashboardPage() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-2xl mx-auto px-6 py-6 space-y-6">
          <DashboardHeader />
          <MetricsBentoGrid />
          <DashboardChartsRow />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <FeedHealthTable />
            </div>
            <div>
              <DecayStatusPanel />
            </div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <AlertsFeed />
            <ThreatActorPanel />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

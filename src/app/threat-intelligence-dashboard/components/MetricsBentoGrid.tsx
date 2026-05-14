import React from 'react';
import OrgRiskScoreCard from './OrgRiskScoreCard';
import ActiveIOCsCard from './ActiveIOCsCard';
import FeedHealthCard from './FeedHealthCard';
import HighConfIOCsCard from './HighConfIOCsCard';
import IngestRateCard from './IngestRateCard';
import CriticalCVEsCard from './CriticalCVEsCard';
import DecayEventsCard from './DecayEventsCard';

// Grid plan: 7 cards
// grid-cols-4
// Row 1: OrgRiskScore (spans 2 cols, taller) + ActiveIOCs + FeedHealth
// Row 2: HighConfIOCs + IngestRate + CriticalCVEs + DecayEvents

export default function MetricsBentoGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {/* Hero: Org Risk Score — spans 2 cols, 2 rows */}
      <div className="md:col-span-2 lg:col-span-2 lg:row-span-2">
        <OrgRiskScoreCard />
      </div>
      {/* Row 1, cols 3-4 */}
      <div className="lg:col-span-1">
        <ActiveIOCsCard />
      </div>
      <div className="lg:col-span-1">
        <FeedHealthCard />
      </div>
      {/* Row 2, cols 3-4 */}
      <div className="lg:col-span-1">
        <HighConfIOCsCard />
      </div>
      <div className="lg:col-span-1">
        <IngestRateCard />
      </div>
      {/* Row 3 full width — 2 cards spanning 2 cols each */}
      <div className="md:col-span-1 lg:col-span-2">
        <CriticalCVEsCard />
      </div>
      <div className="md:col-span-1 lg:col-span-2">
        <DecayEventsCard />
      </div>
    </div>
  );
}
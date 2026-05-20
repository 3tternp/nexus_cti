import React from 'react';
import { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import ThreatActorsContent from './components/ThreatActorsContent';

export default function ThreatActorsPage() {
  return (
    <AppLayout>
      <Suspense fallback={null}>
        <ThreatActorsContent />
      </Suspense>
    </AppLayout>
  );
}

import React, { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import DarkwebMonitoringContent from './components/DarkwebMonitoringContent';

export default function DarkwebMonitoringPage() {
  return (
    <AppLayout>
      <Suspense fallback={null}>
        <DarkwebMonitoringContent />
      </Suspense>
    </AppLayout>
  );
}

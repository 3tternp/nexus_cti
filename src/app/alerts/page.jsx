import React from 'react';
import { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import AlertsContent from './components/AlertsContent';

export default function AlertsPage() {
  return (
    <AppLayout>
      <Suspense fallback={null}>
        <AlertsContent />
      </Suspense>
    </AppLayout>
  );
}

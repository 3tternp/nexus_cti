import React from 'react';
import { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import IOCExplorerContent from './components/IOCExplorerContent';

export default function IOCExplorerPage() {
  return (
    <AppLayout>
      <Suspense fallback={null}>
        <IOCExplorerContent />
      </Suspense>
    </AppLayout>
  );
}

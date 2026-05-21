import React from 'react';
import { Suspense } from 'react';
import AppLayout from '@/components/AppLayout';
import FeedManagerContent from './components/FeedManagerContent';

export default function FeedManagerPage() {
  return (
    <AppLayout>
      <Suspense fallback={null}>
        <FeedManagerContent />
      </Suspense>
    </AppLayout>
  );
}

import React from 'react';
import AppLayout from '@/components/AppLayout';

export default async function ComingSoonPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const featureParam = params?.feature;
  const feature = Array.isArray(featureParam) ? featureParam[0] : featureParam;

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-2xl mx-auto px-6 py-10 space-y-2">
          <h1 className="text-2xl font-bold text-foreground">{feature ?? 'This page'}</h1>
          <p className="text-sm text-muted-foreground">Coming soon.</p>
        </div>
      </div>
    </AppLayout>
  );
}

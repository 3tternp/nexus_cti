import React from 'react';
import Sidebar from './Sidebar';

export default function AppLayout({ children }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <React.Suspense fallback={null}>
        <Sidebar />
      </React.Suspense>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

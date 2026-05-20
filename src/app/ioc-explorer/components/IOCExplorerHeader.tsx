import React from 'react';
import { Download, Plus, RefreshCw } from 'lucide-react';

interface IOCExplorerHeaderProps {
  totalCount: number;
  onRefresh: () => void;
  onExport: () => void;
  onAdd: () => void;
}

export default function IOCExplorerHeader({
  totalCount,
  onRefresh,
  onExport,
  onAdd,
}: IOCExplorerHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">IOC Explorer</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          <span className="font-mono-data font-semibold text-foreground">
            {totalCount.toLocaleString()}
          </span>{' '}
          indicators matching current filters
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
        >
          <RefreshCw size={13} />
          Refresh
        </button>
        <button
          type="button"
          onClick={onExport}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-muted border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all"
        >
          <Download size={13} />
          Export STIX Bundle
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all active:scale-95"
        >
          <Plus size={13} />
          Add IOC
        </button>
      </div>
    </div>
  );
}

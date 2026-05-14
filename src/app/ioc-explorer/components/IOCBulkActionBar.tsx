'use client';

import React from 'react';
import { Download, Trash2, Tag, Share2, X } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface IOCBulkActionBarProps {
  count: number;
  onClear: () => void;
  selectedIds: string[];
}

export default function IOCBulkActionBar({ count, onClear, selectedIds }: IOCBulkActionBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-primary/10 border border-primary/30 rounded-t-md border-b-0 fade-in">
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-primary">
          {count} IOC{count !== 1 ? 's' : ''} selected
        </span>
        <div className="w-px h-4 bg-border" />
        {[
          { id: 'bulk-export', icon: Download, label: 'Export STIX Bundle', onClick: () => {} },
          { id: 'bulk-share', icon: Share2, label: 'Push to SIEM / SOAR', onClick: () => {} },
          { id: 'bulk-tag', icon: Tag, label: 'Add Tags', onClick: () => {} },
          { id: 'bulk-delete', icon: Trash2, label: 'Delete Selected', onClick: () => {}, danger: true },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all active:scale-95 ${
                action.danger
                  ? 'text-danger hover:bg-danger/10 hover:text-danger' :'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <Icon size={12} />
              {action.label}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onClear}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Clear selection"
      >
        <X size={13} />
        Clear
      </button>
    </div>
  );
}
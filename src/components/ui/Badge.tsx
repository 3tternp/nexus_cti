import React from 'react';

type BadgeVariant =
  | 'active' | 'aging' | 'expired' | 'archived' |'healthy'| 'degraded' | 'error' | 'paused' |'tlp-white'| 'tlp-green' | 'tlp-amber' | 'tlp-red' |'info' | 'success' | 'warning' | 'danger' | 'default';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  active: 'badge-active',
  aging: 'badge-aging',
  expired: 'badge-expired',
  archived: 'badge-archived',
  healthy: 'badge-healthy',
  degraded: 'badge-degraded',
  error: 'badge-error',
  paused: 'badge-paused',
  'tlp-white': 'badge-tlp-white',
  'tlp-green': 'badge-tlp-green',
  'tlp-amber': 'badge-tlp-amber',
  'tlp-red': 'badge-tlp-red',
  info: 'bg-primary/10 text-primary border border-primary/25',
  success: 'bg-success/10 text-success border border-success/25',
  warning: 'bg-warning/10 text-warning border border-warning/25',
  danger: 'bg-danger/10 text-danger border border-danger/25',
  default: 'bg-muted text-muted-foreground border border-border',
};

const dotColorClasses: Record<BadgeVariant, string> = {
  active: 'bg-success',
  aging: 'bg-warning',
  expired: 'bg-danger',
  archived: 'bg-muted-foreground',
  healthy: 'bg-success',
  degraded: 'bg-warning',
  error: 'bg-danger',
  paused: 'bg-muted-foreground',
  'tlp-white': 'bg-white',
  'tlp-green': 'bg-success',
  'tlp-amber': 'bg-warning',
  'tlp-red': 'bg-danger',
  info: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  default: 'bg-muted-foreground',
};

export default function Badge({ variant, children, className = '', dot = false }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-2xs font-semibold px-2 py-0.5 rounded-full tracking-wide uppercase ${variantClasses[variant]} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColorClasses[variant]}`} />
      )}
      {children}
    </span>
  );
}
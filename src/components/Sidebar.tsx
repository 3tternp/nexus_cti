'use client';

import React, { useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  LayoutDashboard,
  Search,
  Users,
  Crosshair,
  Radio,
  FileText,
  Share2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bell,
  Shield,
  Activity,
  LogOut,
  Key,
} from 'lucide-react';
import Icon from '@/components/ui/AppIcon';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  group: string;
}

const navItems: NavItem[] = [
  {
    id: 'nav-dashboard',
    label: 'Dashboard',
    href: '/threat-intelligence-dashboard',
    icon: LayoutDashboard,
    group: 'core',
  },
  {
    id: 'nav-ioc',
    label: 'IOC Explorer',
    href: '/ioc-explorer',
    icon: Search,
    badge: 47,
    group: 'core',
  },
  {
    id: 'nav-actors',
    label: 'Threat Actors',
    href: '/threat-actors',
    icon: Users,
    badge: 3,
    group: 'core',
  },
  { id: 'nav-campaigns', label: 'Campaigns', href: '/campaigns', icon: Crosshair, group: 'core' },
  {
    id: 'nav-feeds',
    label: 'Feed Manager',
    href: '/feed-manager',
    icon: Radio,
    badge: 2,
    group: 'intel',
  },
  {
    id: 'nav-hunt',
    label: 'Threat Hunting',
    href: '/threat-hunting',
    icon: Activity,
    group: 'intel',
  },
  { id: 'nav-reports', label: 'Reports', href: '/reports', icon: FileText, group: 'intel' },
  {
    id: 'nav-dissem',
    label: 'Dissemination',
    href: '/dissemination',
    icon: Share2,
    group: 'intel',
  },
  { id: 'nav-alerts', label: 'Alerts', href: '/alerts', icon: Bell, badge: 12, group: 'ops' },
  {
    id: 'nav-apikeys',
    label: 'API Keys',
    href: '/coming-soon?feature=API%20Keys',
    icon: Key,
    group: 'ops',
  },
  {
    id: 'nav-settings',
    label: 'Settings',
    href: '/coming-soon?feature=Settings',
    icon: Settings,
    group: 'ops',
  },
];

const groupLabels: Record<string, string> = {
  core: 'INTELLIGENCE',
  intel: 'OPERATIONS',
  ops: 'ADMINISTRATION',
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentFeature = searchParams.get('feature');

  const groups = ['core', 'intel', 'ops'];

  return (
    <aside
      className={`relative flex flex-col h-screen bg-card border-r border-border sidebar-transition overflow-hidden flex-shrink-0 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center h-16 border-b border-border flex-shrink-0 ${collapsed ? 'justify-center px-0' : 'px-4 gap-3'}`}
      >
        <AppLogo size={32} />
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-sm text-foreground tracking-tight truncate">
              NEXUS-CTI
            </span>
            <span className="text-2xs text-muted-foreground truncate">Threat Intelligence</span>
          </div>
        )}
      </div>

      {/* Workspace badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-md bg-muted border border-border flex items-center gap-2">
          <Shield size={14} className="text-primary flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">ACME Corp SOC</p>
            <p className="text-2xs text-muted-foreground">Workspace · Analyst</p>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {groups.map((group) => {
          const items = navItems.filter((n) => n.group === group);
          return (
            <div key={`group-${group}`}>
              {!collapsed && (
                <p className="text-2xs font-medium text-muted-foreground tracking-widest uppercase px-2 mb-1">
                  {groupLabels[group]}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const itemPath = item.href.split('?')[0];
                  const hrefQuery = item.href.includes('?') ? item.href.split('?')[1] : '';
                  const itemFeature = new URLSearchParams(hrefQuery).get('feature');
                  const isExactActive =
                    pathname === itemPath &&
                    (itemPath !== '/coming-soon' || itemFeature === currentFeature);

                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          const isSamePage =
                            pathname === itemPath &&
                            (itemPath !== '/coming-soon' || itemFeature === currentFeature);
                          if (isSamePage) e.preventDefault();
                        }}
                        className={`group relative flex items-center gap-3 px-2 py-2 rounded-md text-sm transition-all duration-150 ${
                          isExactActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <Icon size={16} className="flex-shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate font-medium">{item.label}</span>
                            {item.badge !== undefined && (
                              <span
                                className={`text-2xs font-semibold px-1.5 py-0.5 rounded-full ${
                                  isExactActive
                                    ? 'bg-primary/20 text-primary'
                                    : 'bg-muted text-muted-foreground'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                        {/* Tooltip for collapsed */}
                        {collapsed && (
                          <div className="absolute left-full ml-2 px-2 py-1 bg-card border border-border rounded text-xs text-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                            {item.label}
                            {item.badge !== undefined && (
                              <span className="ml-1.5 text-primary font-semibold">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom user area */}
      <div className="border-t border-border p-2 flex-shrink-0">
        <div
          className={`flex items-center gap-2 px-2 py-2 rounded-md hover:bg-muted transition-colors cursor-pointer ${collapsed ? 'justify-center' : ''}`}
        >
          <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-primary">MR</span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">Marcus Reyes</p>
              <p className="text-2xs text-muted-foreground truncate">SOC Analyst II</p>
            </div>
          )}
          {!collapsed && <LogOut size={14} className="text-muted-foreground flex-shrink-0" />}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all duration-150 z-10"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}

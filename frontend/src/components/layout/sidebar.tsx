'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Database,
  Wand2,
  GitBranch,
  FileBarChart,
  BarChart3,
  Brain,
  FileText,
  FolderOpen,
  Clock,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    items: [
      { name: 'Home', href: '/', icon: LayoutDashboard },
      { name: 'Workspace', href: '/workspace', icon: FolderOpen },
    ],
  },
  {
    title: 'DATA ENGINE',
    items: [
      { name: 'Data Sources', href: '/data-sources', icon: Database },
      { name: 'Data Preparation', href: '/data-prep', icon: Wand2 },
      { name: 'Data Model', href: '/data-model', icon: GitBranch },
    ],
  },
  {
    title: 'ANALYTICS & AI',
    items: [
      { name: 'Report Builder', href: '/report-builder', icon: FileBarChart },
      { name: 'Dashboard Studio', href: '/dashboard-studio', icon: BarChart3 },
      { name: 'AI Analyst', href: '/ai-analyst', icon: Brain, badge: 'AI' },
      { name: 'Reports', href: '/reports', icon: FileText },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { name: 'Scheduled Refresh', href: '/scheduled-refresh', icon: Clock },
      { name: 'Administration', href: '/admin', icon: Shield },
      { name: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleCollapsed } = useAppStore();
  const { user } = useAuthStore();

  const getInitials = (name?: string) => {
    if (!name) return 'VI';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <aside
      className={cn(
        'relative flex flex-col border-r bg-card/60 backdrop-blur-md transition-all duration-300 ease-in-out z-30 select-none h-screen',
        sidebarCollapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b justify-between">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-3 transition-opacity overflow-hidden',
            sidebarCollapsed ? 'justify-center w-full' : ''
          )}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
            <Brain className="h-5 w-5" />
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="font-bold tracking-tight text-lg text-foreground flex items-center gap-1.5 leading-none">
                VisualIQ <span className="text-[10px] uppercase font-extrabold tracking-widest text-primary bg-primary/10 px-1.5 py-0.5 rounded">AI</span>
              </span>
              <span className="text-[11px] text-muted-foreground truncate leading-normal mt-0.5">
                Modern BI Platform
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {section.title && !sidebarCollapsed && (
              <div className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-muted-foreground/70 uppercase">
                {section.title}
              </div>
            )}
            {section.title && sidebarCollapsed && (
              <div className="my-2 border-t border-border/50" />
            )}

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                const linkContent = (
                  <Link
                    href={item.href}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 outline-none',
                      isActive
                        ? 'bg-primary/10 text-primary shadow-[inset_3px_0_0_0_hsl(var(--primary))] font-semibold'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      sidebarCollapsed ? 'justify-center px-0' : ''
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-105" />
                    {!sidebarCollapsed && (
                      <span className="truncate flex-1">{item.name}</span>
                    )}
                    {!sidebarCollapsed && item.badge && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-1.5 py-0.2 rounded-full">
                        <Sparkles className="h-2.5 w-2.5" />
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );

                if (sidebarCollapsed) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                      <TooltipContent side="right" className="font-medium flex items-center gap-2">
                        {item.name}
                        {item.badge && (
                          <span className="text-[9px] uppercase font-bold bg-primary text-primary-foreground px-1.5 py-0.2 rounded">
                            {item.badge}
                          </span>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return <div key={item.href}>{linkContent}</div>;
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Section & Collapse Toggle */}
      <div className="border-t p-3 space-y-2">
        <div
          className={cn(
            'flex items-center rounded-lg p-1.5 transition-colors',
            sidebarCollapsed ? 'justify-center' : 'gap-3 hover:bg-muted/50'
          )}
        >
          <Avatar className="h-9 w-9 border border-border shrink-0">
            <AvatarImage src={user?.avatar_url || ''} alt={user?.full_name || 'User'} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {getInitials(user?.full_name)}
            </AvatarFallback>
          </Avatar>

          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-semibold text-foreground truncate">
                {user?.full_name || 'Alex Morgan'}
              </span>
              <span className="text-[11px] text-muted-foreground truncate">
                {user?.email || 'alex@visualiq.ai'}
              </span>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapsed}
          className={cn(
            'w-full text-muted-foreground hover:text-foreground h-8 text-xs',
            sidebarCollapsed ? 'px-0 justify-center' : 'justify-between px-2.5'
          )}
        >
          {!sidebarCollapsed && <span>Collapse Sidebar</span>}
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
    </aside>
  );
}

'use client';

import React from 'react';
import {
  BarChart3,
  TableProperties,
  GitBranch,
  Code2,
  Sparkles,
} from 'lucide-react';
import { DesktopView, useDesktopStore } from '@/stores/desktop-store';

interface ViewItem {
  id: DesktopView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const views: ViewItem[] = [
  { id: 'report', label: 'Report View', icon: BarChart3 },
  { id: 'data', label: 'Table / Data View', icon: TableProperties },
  { id: 'model', label: 'Model / Relationship View', icon: GitBranch },
  { id: 'dax', label: 'DAX Query View', icon: Code2 },
  { id: 'copilot', label: 'AI Copilot Analyst', icon: Sparkles },
];

export function DesktopViewSwitcher() {
  const { currentView, setCurrentView } = useDesktopStore();

  return (
    <div className="w-10 bg-[#f3f2f1] dark:bg-[#1b1a19] border-r border-[#e1dfdd] dark:border-[#323130] flex flex-col items-center py-2 select-none shrink-0 z-20">
      <div className="flex flex-col gap-1 w-full">
        {views.map((v) => {
          const Icon = v.icon;
          const isActive = currentView === v.id;

          return (
            <button
              key={v.id}
              onClick={() => setCurrentView(v.id)}
              className={`relative w-full h-10 flex items-center justify-center transition-colors group ${
                isActive
                  ? 'bg-white dark:bg-[#2d2c2b] text-[#107c41] dark:text-emerald-400 font-bold'
                  : 'text-[#605e5c] dark:text-[#a19f9d] hover:text-[#201f1e] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              title={v.label}
            >
              {/* Active left indicator bar */}
              {isActive && (
                <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#107c41] dark:bg-emerald-400" />
              )}
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

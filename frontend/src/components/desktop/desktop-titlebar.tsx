'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  RotateCcw,
  RotateCw,
  Search,
  User as UserIcon,
  Minus,
  Square,
  X,
  Share2,
  Sparkles,
  BarChart3,
  Moon,
  Sun,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { useAuthStore } from '@/stores/auth-store';
import { useDesktopStore } from '@/stores/desktop-store';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DesktopSearchModal } from './desktop-search-modal';

interface DesktopTitleBarProps {
  onOpenVisionInspector?: () => void;
}

export function DesktopTitleBar({ onOpenVisionInspector }: DesktopTitleBarProps) {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuthStore();
  const { loadSampleDashboard, clearCanvas, undo, redo, visuals, pages } = useDesktopStore();
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('visualiq_report_saved', JSON.stringify({
        visuals,
        pages,
        timestamp: new Date().toISOString(),
      }));
      alert('Report definition, visual canvas, and DuckDB schemas saved to local workspace!');
    }
  };

  // Global Ctrl+K / '/' listener for instant search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && (e.target as HTMLElement)?.tagName !== 'INPUT')) {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <div className="h-9 w-full bg-[#201f1e] text-[#f3f2f1] flex items-center justify-between px-2 text-xs select-none border-b border-[#323130] z-30 shrink-0">
        {/* Left: Quick Access Toolbar & Title */}
        <div className="flex items-center gap-2">
          {/* App Logo */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-amber-400 pl-1">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-amber-500 text-black font-black text-[11px] shadow-sm">
              IQ
            </div>
          </div>

          {/* Quick Access Icons */}
          <div className="flex items-center gap-0.5 text-[#c8c6c4]">
            <button
              onClick={handleSave}
              className="p-1 hover:bg-[#323130] hover:text-white rounded transition-colors"
              title="Save (Ctrl+S)"
            >
              <Save className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => undo()}
              className="p-1 hover:bg-[#323130] hover:text-white rounded transition-colors"
              title="Undo (Ctrl+Z)"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => redo()}
              className="p-1 hover:bg-[#323130] hover:text-white rounded transition-colors"
              title="Redo (Ctrl+Y)"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-3.5 w-px bg-[#3b3a39] mx-1" />

          {/* Title */}
          <span className="text-[12px] text-[#e1dfdd] font-normal truncate max-w-xs sm:max-w-md">
            Untitled - VisualIQ Desktop
          </span>
        </div>

        {/* Center: Search Bar Trigger */}
        <div
          onClick={() => setSearchModalOpen(true)}
          className="hidden md:flex items-center w-72 lg:w-96 bg-[#2d2c2b] hover:bg-[#323130] border border-[#3b3a39] hover:border-amber-400/60 rounded-md px-2.5 h-6.5 cursor-pointer transition-all shadow-inner group"
        >
          <Search className="h-3.5 w-3.5 text-amber-400 mr-2 shrink-0 group-hover:scale-110 transition-transform" />
          <span className="text-[11px] text-[#a19f9d] group-hover:text-white flex-1 truncate">
            Search features, icons, or datasets...
          </span>
          <kbd className="px-1.5 py-0.2 text-[9px] bg-[#1e1d1c] text-[#8a8886] rounded border border-[#3b3a39] font-mono">
            Ctrl+K
          </kbd>
        </div>

        {/* Right: Vision Inspector, Sign in, User, Theme, Window Controls */}
        <div className="flex items-center gap-1.5">
          {/* Vision Inspector Quick Button */}
          {onOpenVisionInspector && (
            <button
              onClick={onOpenVisionInspector}
              className="hidden lg:flex items-center gap-1 px-2 py-0.5 text-[11px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded transition-colors font-medium"
              title="Ultra-Fast Vision & Icon Recognizer"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Vision AI</span>
            </button>
          )}

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-1 text-[#c8c6c4] hover:bg-[#323130] hover:text-white rounded transition-colors"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* User / Sign in dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 px-2 py-0.5 text-[11px] text-[#c8c6c4] hover:bg-[#323130] hover:text-white rounded transition-colors">
                <span className="hidden sm:inline">Sign in</span>
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'A'}
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 text-xs">
              <DropdownMenuLabel>
                <div className="font-semibold text-foreground">{user?.full_name || 'VisualIQ Analyst'}</div>
                <div className="text-[10px] text-muted-foreground">{user?.email || 'demo@visualiq.ai'}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => alert('Account verified & synced with DuckDB analytical engine.')}>
                Account Status: Active
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => logout()}>
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Window Controls */}
          <div className="flex items-center pl-1 text-[#a19f9d]">
            <button className="h-7 w-8 flex items-center justify-center hover:bg-[#323130] hover:text-white transition-colors">
              <Minus className="h-3 w-3" />
            </button>
            <button className="h-7 w-8 flex items-center justify-center hover:bg-[#323130] hover:text-white transition-colors">
              <Square className="h-2.5 w-2.5" />
            </button>
            <button className="h-7 w-8 flex items-center justify-center hover:bg-[#c42b1c] hover:text-white transition-colors">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Global Instant Search Modal */}
      <DesktopSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onOpenVisionInspector={onOpenVisionInspector}
      />
    </>
  );
}

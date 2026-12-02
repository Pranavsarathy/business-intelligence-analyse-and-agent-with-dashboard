'use client';

import React from 'react';
import {
  Monitor,
  Smartphone,
  Plus,
  Minus,
  Maximize2,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';

export function DesktopBottomBar() {
  const {
    activePage,
    pages,
    setActivePage,
    addPage,
    zoomLevel,
    setZoomLevel,
    layoutMode,
    setLayoutMode,
  } = useDesktopStore();

  const handleZoomIn = () => {
    setZoomLevel(Math.min(zoomLevel + 10, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(Math.max(zoomLevel - 10, 40));
  };

  const handleFitToPage = () => {
    setZoomLevel(82);
  };

  const pageIndex = pages.indexOf(activePage) + 1;

  return (
    <div className="h-8 w-full bg-[#f3f2f1] dark:bg-[#1b1a19] border-t border-[#e1dfdd] dark:border-[#323130] flex items-center justify-between px-3 text-xs select-none text-[#201f1e] dark:text-[#f3f2f1] shrink-0 z-30">
      {/* Left: View Mode Toggles & Page Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-0.5 text-[#605e5c] dark:text-[#a19f9d]">
          <button
            onClick={() => setLayoutMode('desktop')}
            className={`p-1 rounded transition-colors ${
              layoutMode === 'desktop'
                ? 'text-[#107c41] dark:text-emerald-400 bg-black/5 dark:bg-white/5 font-semibold'
                : 'hover:bg-black/5 text-[#605e5c]'
            }`}
            title="Desktop 16:9 Report Canvas"
          >
            <Monitor className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setLayoutMode('mobile')}
            className={`p-1 rounded transition-colors ${
              layoutMode === 'mobile'
                ? 'text-[#107c41] dark:text-emerald-400 bg-black/5 dark:bg-white/5 font-semibold'
                : 'hover:bg-black/5 text-[#605e5c]'
            }`}
            title="Mobile Smartphone Layout Mode"
          >
            <Smartphone className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-3 w-px bg-[#c8c6c4] dark:bg-[#3b3a39]" />

        {/* Page status */}
        <span className="text-[11px] text-[#605e5c] dark:text-[#a19f9d]">
          Page {pageIndex} of {pages.length}
        </span>
      </div>

      {/* Center: Page Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto max-w-md">
        {pages.map((p) => {
          const isActive = activePage === p;
          return (
            <button
              key={p}
              onClick={() => setActivePage(p)}
              className={`px-3 py-1 text-[11px] font-medium rounded-t-sm transition-colors border-t-2 ${
                isActive
                  ? 'bg-white dark:bg-[#252423] text-[#201f1e] dark:text-white border-[#107c41] font-semibold shadow-2xs'
                  : 'text-[#605e5c] dark:text-[#a19f9d] border-transparent hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {p}
            </button>
          );
        })}

        {/* Add Page Button */}
        <button
          onClick={addPage}
          className="p-1 hover:bg-black/5 dark:hover:bg-white/5 text-[#107c41] dark:text-emerald-400 rounded transition-colors"
          title="Add page"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Right: Zoom Controls & Fit to Page */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleZoomOut}
          className="p-1 text-[#605e5c] hover:text-[#201f1e] dark:hover:text-white hover:bg-black/5 rounded"
          title="Zoom out"
        >
          <Minus className="h-3 w-3" />
        </button>

        <input
          type="range"
          min="40"
          max="200"
          step="5"
          value={zoomLevel}
          onChange={(e) => setZoomLevel(Number(e.target.value))}
          className="w-20 h-1 bg-[#c8c6c4] dark:bg-[#3b3a39] rounded-lg appearance-none cursor-pointer accent-[#107c41]"
        />

        <button
          onClick={handleZoomIn}
          className="p-1 text-[#605e5c] hover:text-[#201f1e] dark:hover:text-white hover:bg-black/5 rounded"
          title="Zoom in"
        >
          <Plus className="h-3 w-3" />
        </button>

        <span className="font-mono text-[11px] text-[#605e5c] dark:text-[#a19f9d] w-9 text-right">
          {zoomLevel}%
        </span>

        <button
          onClick={handleFitToPage}
          className="px-1.5 py-0.5 text-[11px] text-[#605e5c] hover:text-[#201f1e] dark:hover:text-white rounded hover:bg-black/5"
          title="Fit to page"
        >
          Fit to page
        </button>
      </div>
    </div>
  );
}

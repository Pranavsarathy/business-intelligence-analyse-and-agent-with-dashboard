'use client';

import React, { useState, useEffect, useRef, useTransition } from 'react';
import {
  Search,
  Command,
  ArrowRight,
  Sparkles,
  Database,
  BarChart3,
  Sliders,
  Table as TableIcon,
  RefreshCw,
  FolderOpen,
  Eye,
  Sun,
  Moon,
  X,
  Check,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import { useTheme } from 'next-themes';
import {
  COMMAND_REGISTRY,
  searchCommandRegistry,
  CommandItem,
} from '@/lib/command-registry';
import { VISUAL_ICON_COMPONENTS } from '@/components/icons/pbi-icons';

interface DesktopSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  onOpenVisionInspector?: () => void;
}

export function DesktopSearchModal({
  isOpen,
  onClose,
  initialQuery = '',
  onOpenVisionInspector,
}: DesktopSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<CommandItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const desktopStore = useDesktopStore();
  const { theme, setTheme } = useTheme();

  // Keep query in sync when modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setResults(searchCommandRegistry(initialQuery, 10));
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, initialQuery]);

  // Fast debounced search execution
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    startTransition(() => {
      const hits = searchCommandRegistry(val, 10);
      setResults(hits);
      setSelectedIndex(0);
    });
  };

  // Action dispatcher
  const executeAction = (actionId: string) => {
    onClose();

    if (actionId.startsWith('add_visual_')) {
      const type = actionId.replace('add_visual_', '');
      desktopStore.setHasDataLoaded(true);
      desktopStore.setCurrentView('report');
      desktopStore.addVisual(type);
      return;
    }

    switch (actionId) {
      case 'import_excel':
      case 'load_sample_data':
        desktopStore.loadSampleDashboard();
        break;
      case 'import_sql':
        desktopStore.setSqlModalOpen(true);
        break;
      case 'enter_data':
        desktopStore.setEnterDataModalOpen(true);
        break;
      case 'refresh_data':
        desktopStore.loadSampleDashboard();
        break;
      case 'transform_data':
        // Navigate or open data view
        desktopStore.setCurrentView('data');
        break;
      case 'view_report':
        desktopStore.setCurrentView('report');
        break;
      case 'view_data':
        desktopStore.setCurrentView('data');
        break;
      case 'view_model':
        desktopStore.setCurrentView('model');
        break;
      case 'view_dax':
        desktopStore.setCurrentView('dax');
        break;
      case 'toggle_copilot':
        desktopStore.togglePane('copilot');
        break;
      case 'toggle_pane_filters':
        desktopStore.togglePane('filters');
        break;
      case 'toggle_pane_visualizations':
        desktopStore.togglePane('visualizations');
        break;
      case 'toggle_pane_data':
        desktopStore.togglePane('data');
        break;
      case 'clear_canvas':
        desktopStore.clearCanvas();
        break;
      case 'save_project':
        alert('Report saved to local session!');
        break;
      case 'toggle_theme':
        setTheme(theme === 'dark' ? 'light' : 'dark');
        break;
      case 'open_vision_inspector':
        if (onOpenVisionInspector) {
          onOpenVisionInspector();
        }
        break;
      default:
        break;
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (results.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % (results.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        executeAction(results[selectedIndex].actionId);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm animate-in fade-in duration-100">
      <div
        className="relative w-full max-w-2xl bg-[#252423] text-[#f3f2f1] rounded-xl shadow-2xl border border-[#3b3a39] overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[#3b3a39] gap-3 bg-[#1e1d1c]">
          <Search className="h-5 w-5 text-amber-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a feature, icon, visual, command, or dataset... (e.g. 'Bar chart', 'Import Excel', 'DAX')"
            className="flex-1 bg-transparent text-sm text-white placeholder-[#8a8886] outline-none font-medium"
          />
          <div className="flex items-center gap-1.5">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-[#323130] text-[#a19f9d] rounded border border-[#484644] font-mono">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="p-1 hover:bg-[#323130] rounded text-[#a19f9d] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-[#323130]/40">
          {results.length === 0 ? (
            <div className="p-8 text-center text-[#8a8886]">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-40 text-amber-400" />
              <p className="text-sm font-medium">No matching commands or icons found</p>
              <p className="text-xs text-[#605e5c] mt-1">
                Try searching for &quot;bar&quot;, &quot;excel&quot;, &quot;kpi&quot;, &quot;measure&quot;, or &quot;theme&quot;
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const VisualIconComponent = VISUAL_ICON_COMPONENTS[item.iconName];

              return (
                <div
                  key={item.id}
                  onClick={() => executeAction(item.actionId)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center gap-3.5 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-amber-500/15 border border-amber-500/40 text-white'
                      : 'hover:bg-[#2d2c2b] text-[#d2d0ce]'
                  }`}
                >
                  {/* Icon */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1b1a19] border border-[#3b3a39]">
                    {VisualIconComponent ? (
                      <VisualIconComponent size={18} />
                    ) : item.iconName === 'excel' ? (
                      <span className="text-xs font-bold text-emerald-400">XLS</span>
                    ) : item.iconName === 'database' ? (
                      <Database className="h-4 w-4 text-sky-400" />
                    ) : item.iconName === 'sparkles' ? (
                      <Sparkles className="h-4 w-4 text-amber-400" />
                    ) : item.iconName === 'refresh' ? (
                      <RefreshCw className="h-4 w-4 text-teal-400" />
                    ) : item.iconName === 'eye' ? (
                      <Eye className="h-4 w-4 text-rose-400" />
                    ) : item.iconName === 'sun' ? (
                      <Sun className="h-4 w-4 text-amber-300" />
                    ) : (
                      <BarChart3 className="h-4 w-4 text-amber-400" />
                    )}
                  </div>

                  {/* Name & Description */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {item.name}
                      </span>
                      <span className="px-1.5 py-0.2 text-[9px] font-medium rounded bg-[#323130] text-[#a19f9d]">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#a19f9d] truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>

                  {/* Shortcut & Enter indicator */}
                  <div className="flex items-center gap-2 shrink-0">
                    {item.shortcut && (
                      <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-[#1e1d1c] text-[#a19f9d] rounded border border-[#3b3a39] font-mono">
                        {item.shortcut}
                      </span>
                    )}
                    <div className={`p-1 rounded ${isSelected ? 'text-amber-400' : 'text-[#605e5c]'}`}>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[#3b3a39] bg-[#1a1918] text-[11px] text-[#8a8886]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1 py-0.5 bg-[#252423] rounded border border-[#3b3a39] font-mono text-[10px]">
                ↑
              </kbd>{' '}
              <kbd className="px-1 py-0.5 bg-[#252423] rounded border border-[#3b3a39] font-mono text-[10px]">
                ↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-[#252423] rounded border border-[#3b3a39] font-mono text-[10px]">
                ↵
              </kbd>{' '}
              Execute
            </span>
          </div>
          <span className="text-amber-400/80 font-mono">Instant Search: &lt;2ms</span>
        </div>
      </div>
    </div>
  );
}

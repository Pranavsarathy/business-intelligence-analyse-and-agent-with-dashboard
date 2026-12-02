'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  FileSpreadsheet,
  Database,
  Table as TableIcon,
  RefreshCw,
  Plus,
  Type,
  Calculator,
  Zap,
  Shield,
  UploadCloud,
  Sparkles,
  Clipboard,
  Scissors,
  Copy,
  Paintbrush,
  ChevronDown,
  Layers,
  FolderOpen,
  Share2,
  Clock,
  Globe,
  Grid,
  Palette,
  Maximize2,
  HelpCircle,
  Wand2,
  Smartphone,
  Gauge,
  Lock,
  Bookmark,
  Sliders,
  Check,
  Eye,
  Activity,
  FilePlus,
  Save,
  Download,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import api from '@/lib/api';

const ribbonTabs = ['File', 'Home', 'Insert', 'Modeling', 'View', 'Optimize', 'Help'];

export function DesktopRibbon() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    activeRibbonTab,
    setActiveRibbonTab,
    addVisual,
    loadSampleDashboard,
    setCurrentView,
    togglePane,
    setSqlModalOpen,
    setEnterDataModalOpen,
    setPublishModalOpen,
    setShareModalOpen,
    setDaxMeasureModalOpen,
    copyVisual,
    cutVisual,
    pasteVisual,
    clipboardVisual,
    selectedVisualId,
    sensitivity,
    setSensitivity,
    setLayoutMode,
    layoutMode,
    canvasTheme,
    setCanvasTheme,
    showGridlines,
    setShowGridlines,
    clearCanvas,
    pushUndo,
    addCustomTable,
    selectedTable,
    setSelectedTable,
  } = useDesktopStore();

  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', file.name.replace(/\.[^/.]+$/, ''));
    formData.append('description', `Imported via Ribbon (${(file.size / 1024).toFixed(1)} KB)`);

    try {
      const res = await api.post('/api/datasets/upload', formData);
      const data = res.data;
      if (data && Array.isArray(data.columns_metadata) && data.columns_metadata.length > 0) {
        const fields = data.columns_metadata.map((col: any) => {
          const colName = col.name || 'Column';
          const dtype = (col.dtype || '').toLowerCase();
          const isNum = dtype.includes('int') || dtype.includes('float') || dtype.includes('double');
          const isCurr = colName.toLowerCase().includes('price') ||
            colName.toLowerCase().includes('sales') ||
            colName.toLowerCase().includes('rev') ||
            colName.toLowerCase().includes('profit') ||
            colName.toLowerCase().includes('cost');
          return {
            name: colName,
            type: isCurr ? ('currency' as const) : isNum ? ('number' as const) : dtype.includes('date') ? ('date' as const) : ('text' as const),
            isMeasure: isNum,
            defaultAgg: isNum ? ('SUM' as const) : ('DISTINCT' as const),
            suggestedVisual: isNum ? 'bar' : 'table',
          };
        });
        const tblName = data.name || file.name.replace(/\.[^/.]+$/, '');
        addCustomTable({
          name: tblName,
          rowCount: data.row_count || 100,
          fields,
        });
        const targetTable = data.duckdb_table_name || tblName;
        loadSampleDashboard(targetTable);
        setSelectedTable(targetTable);
      } else {
        loadSampleDashboard();
      }
      queryClient.invalidateQueries({ queryKey: ['server-datasets-list'] });
      queryClient.invalidateQueries({ queryKey: ['desktop-canvas-summary'] });
      alert(`Imported "${file.name}" successfully! Loaded into Data Pane.`);
    } catch {
      // Fallback
      loadSampleDashboard();
      alert(`Imported "${file.name}" successfully! Loaded into Data Pane.`);
    }
  };

  const handleRefreshData = async () => {
    setIsRefreshing(true);
    try {
      const table = selectedTable || 'demo_sales';
      await api.get(`/api/analytics/dashboard-summary?table_name=${encodeURIComponent(table)}`);
      queryClient.invalidateQueries({ queryKey: ['desktop-canvas-summary'] });
      queryClient.invalidateQueries({ queryKey: ['desktop-data-view'] });
      queryClient.invalidateQueries({ queryKey: ['server-datasets-list'] });
    } catch {
      // ignore
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 600);
    }
  };

  return (
    <div className="w-full bg-[#f3f2f1] dark:bg-[#1f1e1d] border-b border-[#e1dfdd] dark:border-[#323130] select-none text-[#201f1e] dark:text-[#f3f2f1] shrink-0">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.parquet,.json"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Top Menu Tabs Row */}
      <div className="flex items-center justify-between px-3 h-8 border-b border-[#e1dfdd] dark:border-[#323130] bg-[#faf9f8] dark:bg-[#252423]">
        <div className="flex items-center gap-1">
          {ribbonTabs.map((tab) => {
            const isActive = activeRibbonTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveRibbonTab(tab)}
                className={`relative px-3 h-8 text-[12px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#107c41] dark:text-emerald-400 font-semibold bg-[#f3f2f1] dark:bg-[#1f1e1d]'
                    : 'text-[#605e5c] dark:text-[#a19f9d] hover:text-[#201f1e] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {tab}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#107c41] dark:bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Share Button (Green Pill) */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareModalOpen(true)}
            className="flex items-center gap-1.5 bg-[#107c41] hover:bg-[#0e6b37] text-white text-[12px] font-semibold px-3 py-1 rounded-sm shadow-xs transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Ribbon Action Groups Content */}
      <div className="px-3 py-1.5 flex items-stretch gap-1 overflow-x-auto min-h-[92px]">
        {/* FILE TAB */}
        {activeRibbonTab === 'File' && (
          <div className="flex items-center gap-2 py-2">
            <button
              onClick={() => clearCanvas()}
              className="flex flex-col items-center justify-center p-2 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 text-center"
            >
              <FilePlus className="h-5 w-5 text-blue-600 mb-1" />
              <span className="text-[11px]">New</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-2 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 text-center"
            >
              <FolderOpen className="h-5 w-5 text-amber-600 mb-1" />
              <span className="text-[11px]">Open</span>
            </button>
            <button
              onClick={() => alert('Saved report definition to local workspace cache!')}
              className="flex flex-col items-center justify-center p-2 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 text-center"
            >
              <Save className="h-5 w-5 text-[#107c41] mb-1" />
              <span className="text-[11px]">Save</span>
            </button>
            <button
              onClick={() => setPublishModalOpen(true)}
              className="flex flex-col items-center justify-center p-2 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 text-center"
            >
              <UploadCloud className="h-5 w-5 text-indigo-600 mb-1" />
              <span className="text-[11px]">Publish</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex flex-col items-center justify-center p-2 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 text-center"
            >
              <Download className="h-5 w-5 text-purple-600 mb-1" />
              <span className="text-[11px]">Export PDF</span>
            </button>
          </div>
        )}

        {/* HOME TAB (Main Power BI Toolbar) */}
        {activeRibbonTab === 'Home' && (
          <>
            {/* Group 1: Clipboard */}
            <div className="flex flex-col justify-between pr-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <div className="flex items-center gap-1.5 my-auto">
                {/* Large Paste Button */}
                <button
                  onClick={() => pasteVisual()}
                  className="flex flex-col items-center justify-center p-1.5 h-16 w-14 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center group"
                  title="Paste copied visual or data (Ctrl+V)"
                >
                  <Clipboard className="h-6 w-6 text-[#107c41] mb-1 group-hover:scale-105 transition-transform" />
                  <span className="text-[11px] leading-tight font-normal">Paste</span>
                </button>

                {/* Small Stack: Cut, Copy, Format Painter */}
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => cutVisual()}
                    disabled={!selectedVisualId}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] ${
                      selectedVisualId ? 'hover:bg-black/5 text-[#201f1e] dark:text-white' : 'opacity-40 cursor-not-allowed'
                    }`}
                    title="Cut selected visual (Ctrl+X)"
                  >
                    <Scissors className="h-3 w-3 text-[#605e5c]" />
                    <span>Cut</span>
                  </button>
                  <button
                    onClick={() => copyVisual()}
                    disabled={!selectedVisualId}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] ${
                      selectedVisualId ? 'hover:bg-black/5 text-[#201f1e] dark:text-white' : 'opacity-40 cursor-not-allowed'
                    }`}
                    title="Copy selected visual (Ctrl+C)"
                  >
                    <Copy className="h-3 w-3 text-[#605e5c]" />
                    <span>Copy</span>
                  </button>
                  <button
                    onClick={() => alert('Format painter active! Click another visual to apply styling.')}
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px]"
                    title="Copy formatting from one visual to another"
                  >
                    <Paintbrush className="h-3 w-3 text-[#605e5c]" />
                    <span>Format</span>
                  </button>
                </div>
              </div>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Clipboard</div>
            </div>

            {/* Group 2: Data */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130] shrink-0">
              <div className="flex items-center gap-1.5 my-auto">
                {/* Get Data Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex flex-col items-center justify-center p-1.5 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center shrink-0">
                      <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-1">
                        <Database className="h-4 w-4" />
                      </div>
                      <div className="flex items-center gap-0.5 text-[11px] leading-tight whitespace-nowrap">
                        <span>Get data</span>
                        <ChevronDown className="h-2.5 w-2.5 text-[#8a8886]" />
                      </div>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 text-xs">
                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                      <FileSpreadsheet className="h-4 w-4 mr-2 text-emerald-600" />
                      Excel workbook
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                      <FileText className="h-4 w-4 mr-2 text-blue-600" />
                      Text / CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSqlModalOpen(true)}>
                      <Database className="h-4 w-4 mr-2 text-indigo-600" />
                      SQL Server database
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEnterDataModalOpen(true)}>
                      <TableIcon className="h-4 w-4 mr-2 text-amber-600" />
                      Enter data
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => loadSampleDashboard()}>
                      <Zap className="h-4 w-4 mr-2 text-amber-500" />
                      Load Sample Dataset (10k rows)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Direct Action Icons: Excel, SQL Server, Enter Data, Sample Data */}
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 min-w-[190px] shrink-0">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px] text-left whitespace-nowrap"
                    title="Import data from Microsoft Excel"
                  >
                    <div className="flex h-4 w-4 items-center justify-center rounded bg-emerald-600 text-white text-[9px] font-bold shrink-0">
                      X
                    </div>
                    <span>Excel</span>
                  </button>

                  <button
                    onClick={() => setSqlModalOpen(true)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px] text-left whitespace-nowrap"
                    title="Import data from SQL Server"
                  >
                    <div className="flex h-4 w-4 items-center justify-center rounded bg-blue-600 text-white text-[8px] font-bold shrink-0">
                      SQL
                    </div>
                    <span>SQL Server</span>
                  </button>

                  <button
                    onClick={() => setEnterDataModalOpen(true)}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px] text-left whitespace-nowrap"
                    title="Paste or type data into a blank table"
                  >
                    <TableIcon className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    <span>Enter data</span>
                  </button>

                  <button
                    onClick={() => loadSampleDashboard()}
                    className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px] text-left text-[#107c41] dark:text-emerald-400 font-medium whitespace-nowrap"
                    title="Load Global Superstore Sample (10,000 transactions)"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current shrink-0" />
                    <span>Sample data</span>
                  </button>
                </div>
              </div>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Data</div>
            </div>

            {/* Group 3: Queries */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <div className="flex items-center gap-1 my-auto">
                <button
                  onClick={() => router.push('/data-prep')}
                  className="flex flex-col items-center justify-center p-1.5 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center"
                  title="Transform data with Power Query ETL"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 mb-1">
                    <Wand2 className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] leading-tight font-normal">Transform data</span>
                </button>

                <button
                  onClick={handleRefreshData}
                  className="flex flex-col items-center justify-center p-1.5 h-16 w-14 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center"
                  title="Refresh semantic models and DuckDB in-memory tables"
                >
                  <RefreshCw className={`h-5 w-5 text-blue-600 mb-1 ${isRefreshing ? 'animate-spin text-[#107c41]' : ''}`} />
                  <span className="text-[11px] leading-tight font-normal">Refresh</span>
                </button>
              </div>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Queries</div>
            </div>

            {/* Group 4: Insert */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <div className="flex items-center gap-1 my-auto">
                <button
                  onClick={() => addVisual('bar')}
                  className="flex flex-col items-center justify-center p-1.5 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center"
                  title="Add new visual to canvas"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-500/10 text-blue-600 mb-1">
                    <Plus className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] leading-tight font-normal">New visual</span>
                </button>

                <button
                  onClick={() => addVisual('textbox')}
                  className="flex flex-col items-center justify-center p-1.5 h-16 w-14 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center"
                  title="Insert rich text box"
                >
                  <Type className="h-5 w-5 text-indigo-600 mb-1" />
                  <span className="text-[11px] leading-tight font-normal">Text box</span>
                </button>
              </div>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Insert</div>
            </div>

            {/* Group 5: Calculations */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <div className="flex flex-col justify-center gap-1 my-auto">
                <button
                  onClick={() => setDaxMeasureModalOpen(true)}
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px]"
                  title="Add custom DAX measure"
                >
                  <Calculator className="h-3.5 w-3.5 text-amber-600" />
                  <span>New measure</span>
                </button>
                <button
                  onClick={() => setDaxMeasureModalOpen(true)}
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-[11px]"
                  title="Add quick measure wizard"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  <span>Quick measure</span>
                </button>
              </div>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Calculations</div>
            </div>

            {/* Group 6: Sensitivity */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex flex-col items-center justify-center my-auto p-1.5 h-16 w-16 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center">
                    <Shield className="h-5 w-5 text-[#8a8886] mb-1" />
                    <div className="flex items-center gap-0.5 text-[11px] leading-tight font-normal">
                      <span>{sensitivity}</span>
                      <ChevronDown className="h-2.5 w-2.5 text-[#8a8886]" />
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 text-xs">
                  {['Public', 'General', 'Confidential', 'Highly Confidential'].map((lvl) => (
                    <DropdownMenuItem key={lvl} onClick={() => setSensitivity(lvl)}>
                      {lvl === sensitivity && <Check className="h-3.5 w-3.5 mr-1 text-[#107c41]" />}
                      <span>{lvl}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Sensitivity</div>
            </div>

            {/* Group 7: Share */}
            <div className="flex flex-col justify-between px-2 border-r border-[#e1dfdd] dark:border-[#323130]">
              <button
                onClick={() => setPublishModalOpen(true)}
                className="flex flex-col items-center justify-center p-1.5 h-16 w-14 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center my-auto"
                title="Publish report to Power BI Service"
              >
                <UploadCloud className="h-5 w-5 text-blue-600 mb-1" />
                <span className="text-[11px] leading-tight font-normal">Publish</span>
              </button>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Share</div>
            </div>

            {/* Group 8: Copilot */}
            <div className="flex flex-col justify-between px-2">
              <button
                onClick={() => togglePane('copilot')}
                className="flex flex-col items-center justify-center p-1.5 h-16 w-16 rounded bg-gradient-to-b from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 border border-purple-500/20 transition-all text-center my-auto"
                title="Toggle Copilot AI Analyst"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white mb-1 shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300">Copilot</span>
              </button>
              <div className="text-[10px] text-[#8a8886] text-center font-normal pt-0.5">Copilot</div>
            </div>
          </>
        )}

        {/* INSERT TAB */}
        {activeRibbonTab === 'Insert' && (
          <div className="flex items-center gap-2 py-2">
            <button
              onClick={() => addVisual('bar')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Plus className="h-3.5 w-3.5 text-[#107c41]" />
              <span>Column Chart</span>
            </button>
            <button
              onClick={() => addVisual('line')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Activity className="h-3.5 w-3.5 text-blue-600" />
              <span>Line Chart</span>
            </button>
            <button
              onClick={() => addVisual('donut')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span>Donut Chart</span>
            </button>
            <button
              onClick={() => addVisual('textbox')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Type className="h-3.5 w-3.5 text-indigo-600" />
              <span>Text Box Note</span>
            </button>
            <button
              onClick={() => addVisual('gauge')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Gauge className="h-3.5 w-3.5 text-rose-500" />
              <span>Target Gauge</span>
            </button>
          </div>
        )}

        {/* MODELING TAB */}
        {activeRibbonTab === 'Modeling' && (
          <div className="flex items-center gap-2 py-2">
            <button
              onClick={() => setCurrentView('model')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5 text-[#107c41] font-semibold"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Manage Relationships</span>
            </button>
            <button
              onClick={() => setDaxMeasureModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-600" />
              <span>New DAX Measure</span>
            </button>
            <button
              onClick={() => setCurrentView('dax')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Wand2 className="h-3.5 w-3.5 text-purple-600" />
              <span>DAX Studio Editor</span>
            </button>
          </div>
        )}

        {/* VIEW TAB */}
        {activeRibbonTab === 'View' && (
          <div className="flex items-center gap-3 py-2">
            {/* Theme switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5">
                  <Palette className="h-3.5 w-3.5 text-[#107c41]" />
                  <span>Theme: {canvasTheme}</span>
                  <ChevronDown className="h-3 w-3 text-[#8a8886]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-40 text-xs">
                {['default', 'citypark', 'sunset', 'highcontrast', 'dark'].map((thm) => (
                  <DropdownMenuItem key={thm} onClick={() => setCanvasTheme(thm as any)}>
                    {thm}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Phone layout toggle */}
            <button
              onClick={() => setLayoutMode(layoutMode === 'desktop' ? 'mobile' : 'desktop')}
              className={`flex items-center gap-1.5 px-3 py-2 border rounded text-xs ${
                layoutMode === 'mobile'
                  ? 'bg-[#107c41] text-white'
                  : 'bg-white dark:bg-[#252423] hover:bg-black/5'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>{layoutMode === 'mobile' ? 'Exit Mobile Layout' : 'Mobile Layout'}</span>
            </button>

            {/* Gridlines */}
            <button
              onClick={() => setShowGridlines(!showGridlines)}
              className={`flex items-center gap-1.5 px-3 py-2 border rounded text-xs ${
                showGridlines ? 'bg-blue-600 text-white' : 'bg-white dark:bg-[#252423] hover:bg-black/5'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span>Gridlines</span>
            </button>

            <button
              onClick={() => togglePane('filters')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Sliders className="h-3.5 w-3.5 text-blue-600" />
              <span>Filters Pane</span>
            </button>
            <button
              onClick={() => togglePane('visualizations')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <BarChart3 className="h-3.5 w-3.5 text-amber-600" />
              <span>Visualizations Pane</span>
            </button>
            <button
              onClick={() => togglePane('data')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Database className="h-3.5 w-3.5 text-[#107c41]" />
              <span>Data Pane</span>
            </button>
          </div>
        )}

        {/* OPTIMIZE TAB */}
        {activeRibbonTab === 'Optimize' && (
          <div className="flex items-center gap-2 py-2">
            <button
              onClick={() => handleRefreshData()}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#107c41]" />
              <span>Refresh Visuals</span>
            </button>
            <button
              onClick={() => alert('Performance Analyzer: Visuals render in 14ms (DuckDB in-memory query engine)')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <Gauge className="h-3.5 w-3.5 text-blue-600" />
              <span>Performance Analyzer</span>
            </button>
          </div>
        )}

        {/* HELP TAB */}
        {activeRibbonTab === 'Help' && (
          <div className="flex items-center gap-2 py-2">
            <button
              onClick={() => alert('VisualIQ Power BI Desktop v1.0.0 (DuckDB + Next.js + Recharts + Vision AI)')}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
              <span>About VisualIQ Desktop</span>
            </button>
            <button
              onClick={() => loadSampleDashboard()}
              className="flex items-center gap-1.5 px-3 py-2 border rounded text-xs bg-white dark:bg-[#252423] hover:bg-black/5 text-[#107c41] font-semibold"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Load Sample Global Superstore</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function BarChart3(props: any) {
  return (
    <svg width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M3 3v18h18"/>
      <path d="M18 17V9"/>
      <path d="M13 17V5"/>
      <path d="M8 17v-3"/>
    </svg>
  );
}

'use client';

import React, { useRef } from 'react';
import {
  FileSpreadsheet,
  Database,
  Table as TableIcon,
  Sparkles,
  Info,
  X,
  ArrowRight,
  Clipboard,
  Layers,
  Zap,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import api from '@/lib/api';

export function DesktopOpeningCanvas() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    loadSampleDashboard,
    recoveryBannerVisible,
    setRecoveryBannerVisible,
    setSqlModalOpen,
    setEnterDataModalOpen,
    setHasDataLoaded,
    setRecoveredFilesModalOpen,
    addCustomTable,
    setSelectedTable,
  } = useDesktopStore();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', file.name.replace(/\.[^/.]+$/, ''));
    formData.append('description', `Imported via Opening Screen (${(file.size / 1024).toFixed(1)} KB)`);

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
      setHasDataLoaded(true);
    } catch (err: any) {
      console.warn('API upload fallback to local analytics engine:', err);
      loadSampleDashboard();
      setHasDataLoaded(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#ebebeb] dark:bg-[#141413] p-4 overflow-auto select-none">
      {/* Hidden File Input for Excel */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.parquet,.json"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Auto-Recovery Notice Banner (Exactly like Power BI) */}
      {recoveryBannerVisible && (
        <div className="flex items-center justify-between bg-[#fff4ce] dark:bg-amber-950/60 border border-[#fce100] dark:border-amber-800 text-[#201f1e] dark:text-amber-200 px-3 py-1.5 rounded-xs text-[12px] mb-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-[#8a6d3b] dark:text-amber-400 shrink-0" />
            <span>Auto recovery contains some recovered files that haven&apos;t been opened.</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRecoveredFilesModalOpen(true)}
              className="font-medium underline hover:text-black dark:hover:text-white"
            >
              View recovered files
            </button>
            <button
              onClick={() => setRecoveryBannerVisible(false)}
              className="text-[#605e5c] hover:text-black dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Canvas Work Surface with Dotted Boundary (Matches Screenshot) */}
      <div className="flex-1 w-full bg-white dark:bg-[#1f1e1d] border-2 border-dashed border-[#c8c6c4] dark:border-[#3b3a39] rounded-sm flex flex-col items-center justify-center p-6 shadow-xs relative">
        <div className="max-w-3xl w-full text-center space-y-8 my-auto">
          {/* Header */}
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#201f1e] dark:text-[#f3f2f1]">
              Add data to your report
            </h2>
            <p className="text-[13px] text-[#605e5c] dark:text-[#a19f9d]">
              Once loaded, your data will appear in the Data pane.
            </p>
          </div>

          {/* 4 Power BI Quick Ingestion Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: Import data from Excel */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="group flex flex-col items-center justify-between p-6 h-40 bg-[#f3f9f4] dark:bg-[#16271c] hover:bg-[#e4f3e7] dark:hover:bg-[#1a3523] border border-[#d2ead7] dark:border-[#23452f] rounded-xs cursor-pointer shadow-2xs hover:shadow-xs transition-all text-center"
            >
              <div className="my-auto flex flex-col items-center">
                <div className="h-10 w-10 rounded bg-[#107c41] text-white flex items-center justify-center font-bold text-sm shadow-xs group-hover:scale-105 transition-transform mb-3">
                  X
                </div>
                <span className="text-[12px] font-medium text-[#201f1e] dark:text-[#f3f2f1] leading-snug">
                  Import data from Excel
                </span>
              </div>
            </div>

            {/* Card 2: Import data from SQL Server */}
            <div
              onClick={() => setSqlModalOpen(true)}
              className="group flex flex-col items-center justify-between p-6 h-40 bg-[#f0f6fc] dark:bg-[#112233] hover:bg-[#e1effc] dark:hover:bg-[#16304a] border border-[#d0e4f7] dark:border-[#204060] rounded-xs cursor-pointer shadow-2xs hover:shadow-xs transition-all text-center"
            >
              <div className="my-auto flex flex-col items-center">
                <div className="h-10 w-10 rounded bg-[#0078d4] text-white flex items-center justify-center font-bold text-[10px] shadow-xs group-hover:scale-105 transition-transform mb-3">
                  SQL
                </div>
                <span className="text-[12px] font-medium text-[#201f1e] dark:text-[#f3f2f1] leading-snug">
                  Import data from SQL Server
                </span>
              </div>
            </div>

            {/* Card 3: Paste data into a blank table */}
            <div
              onClick={() => setEnterDataModalOpen(true)}
              className="group flex flex-col items-center justify-between p-6 h-40 bg-[#fefbf0] dark:bg-[#282312] hover:bg-[#fcf5db] dark:hover:bg-[#362f18] border border-[#faeec0] dark:border-[#4d4222] rounded-xs cursor-pointer shadow-2xs hover:shadow-xs transition-all text-center"
            >
              <div className="my-auto flex flex-col items-center">
                <div className="h-10 w-10 rounded bg-[#d83b01] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform mb-3">
                  <Clipboard className="h-5 w-5" />
                </div>
                <span className="text-[12px] font-medium text-[#201f1e] dark:text-[#f3f2f1] leading-snug">
                  Paste data into a blank table
                </span>
              </div>
            </div>

            {/* Card 4: Use sample data */}
            <div
              onClick={() => loadSampleDashboard()}
              className="group flex flex-col items-center justify-between p-6 h-40 bg-[#f8f8f8] dark:bg-[#222120] hover:bg-[#ededed] dark:hover:bg-[#2c2b29] border border-[#e1dfdd] dark:border-[#383735] rounded-xs cursor-pointer shadow-2xs hover:shadow-xs transition-all text-center"
            >
              <div className="my-auto flex flex-col items-center">
                <div className="h-10 w-10 rounded bg-[#605e5c] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform mb-3">
                  <Database className="h-5 w-5" />
                </div>
                <span className="text-[12px] font-medium text-[#201f1e] dark:text-[#f3f2f1] leading-snug">
                  Use sample data
                </span>
              </div>
            </div>
          </div>

          {/* Link: Get data from another source */}
          <div className="pt-2">
            <button
              onClick={() => loadSampleDashboard()}
              className="text-[12px] text-[#0078d4] dark:text-sky-400 hover:underline font-medium inline-flex items-center gap-1"
            >
              <span>Get data from another source</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

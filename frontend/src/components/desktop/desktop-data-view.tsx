'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TableProperties,
  Database,
  Filter,
  ArrowUpDown,
  Search,
  Download,
  Loader2,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';

export function DesktopDataView() {
  const { selectedTable, setSelectedTable } = useDesktopStore();
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch list of all datasets
  const { data: datasetList } = useQuery({
    queryKey: ['desktop-data-view-datasets'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/datasets/');
        return res.data?.items || [];
      } catch {
        return [];
      }
    },
    staleTime: 5000,
  });

  // Fetch actual records from DuckDB
  const { data, isLoading } = useQuery({
    queryKey: ['desktop-data-view', selectedTable],
    queryFn: async () => {
      const items = datasetList || [];
      const match = items.find(
        (d: any) =>
          d.duckdb_table_name === selectedTable ||
          d.name === selectedTable ||
          d.name.toLowerCase().includes(selectedTable.toLowerCase().replace('demo_', ''))
      );
      const dsId = match ? match.id : items[0]?.id;

      if (!dsId) return { columns: [], rows: [], total_rows: 0 };
      const previewRes = await api.get(`/api/datasets/${dsId}/preview?limit=100`);
      return previewRes.data;
    },
    enabled: !!datasetList,
  });

  const columns: string[] = data?.columns || [];
  const rows: any[] = data?.rows || [];
  const totalRows: number = data?.total_rows || rows.length;

  const filteredRows = searchTerm
    ? rows.filter((r) =>
        Object.values(r).some((v) =>
          String(v).toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : rows;

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-[#1f1e1d] select-none overflow-hidden">
      {/* Table Toolbar */}
      <div className="h-10 border-b border-[#e1dfdd] dark:border-[#323130] bg-[#faf9f8] dark:bg-[#252423] flex items-center justify-between px-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-semibold text-[#201f1e] dark:text-[#f3f2f1]">
            <Database className="h-3.5 w-3.5 text-blue-600" />
            <span>Table:</span>
          </div>

          <div className="w-52">
            <Select value={selectedTable} onValueChange={setSelectedTable}>
              <SelectTrigger className="h-7 text-xs bg-white dark:bg-[#1b1a19] truncate">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {datasetList && datasetList.length > 0 ? (
                  datasetList.map((ds: any) => (
                    <SelectItem key={ds.id} value={ds.duckdb_table_name || ds.name}>
                      {ds.name} ({ds.row_count?.toLocaleString() || 0} rows)
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="demo_sales">demo_sales (10k rows)</SelectItem>
                    <SelectItem value="demo_customers">demo_customers (2k rows)</SelectItem>
                    <SelectItem value="demo_products">demo_products (500 rows)</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <span className="text-[11px] text-[#605e5c] dark:text-[#a19f9d] font-mono">
            {totalRows.toLocaleString()} rows • {columns.length} columns
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white dark:bg-[#1b1a19] border border-[#e1dfdd] dark:border-[#323130] rounded px-2 h-6 w-48">
            <Search className="h-3 w-3 text-[#8a8886] mr-1.5 shrink-0" />
            <input
              placeholder="Filter table rows..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-[11px] outline-none w-full placeholder-[#8a8886]"
            />
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center text-[#605e5c] text-xs gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-[#107c41]" />
            <span>Reading columns from DuckDB in-memory engine...</span>
          </div>
        ) : (
          <table className="w-full text-xs text-left border-collapse font-mono">
            <thead className="bg-[#f3f2f1] dark:bg-[#252423] text-[#201f1e] dark:text-[#f3f2f1] sticky top-0 border-b border-[#e1dfdd] dark:border-[#323130] z-10 shadow-2xs">
              <tr>
                <th className="w-10 p-2 text-center text-[#8a8886] border-r border-[#e1dfdd] dark:border-[#323130]">
                  #
                </th>
                {columns.map((c) => (
                  <th
                    key={c}
                    className="p-2 border-r border-[#e1dfdd] dark:border-[#323130] font-semibold whitespace-nowrap"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span>{c}</span>
                      <ArrowUpDown className="h-2.5 w-2.5 opacity-40" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3f2f1] dark:divide-[#252423]">
              {filteredRows.map((r, rIdx) => (
                <tr key={rIdx} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="p-2 text-center text-[#8a8886] border-r border-[#f3f2f1] dark:border-[#252423]">
                    {rIdx + 1}
                  </td>
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="p-2 border-r border-[#f3f2f1] dark:border-[#252423] whitespace-nowrap text-[#201f1e] dark:text-[#f3f2f1]"
                    >
                      {String(r[col] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

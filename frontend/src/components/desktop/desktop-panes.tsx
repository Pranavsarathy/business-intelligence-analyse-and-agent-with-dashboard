'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Table as TableIcon,
  TrendingUp,
  Sliders,
  ChevronRight,
  ChevronDown,
  Search,
  Check,
  Hash,
  Type,
  Calendar,
  X,
  Plus,
  Maximize2,
  ChevronLeft,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { useDesktopStore } from '@/stores/desktop-store';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  VISUAL_ICON_COMPONENTS,
  FieldMeasureIcon,
  FieldTextIcon,
  FieldCurrencyIcon,
  FieldDateIcon,
  FieldGeoIcon,
  FieldPercentIcon,
} from '@/components/icons/pbi-icons';

// Full Power BI Desktop Visual Icons Gallery (6x6 Grid matching screenshot)
const visualIcons = [
  { id: 'stacked-bar', name: 'Stacked bar chart', iconKey: 'stacked-bar' },
  { id: 'stacked-column', name: 'Stacked column chart', iconKey: 'stacked-column' },
  { id: 'clustered-bar', name: 'Clustered bar chart', iconKey: 'clustered-bar' },
  { id: 'bar', name: 'Clustered column chart', iconKey: 'bar' },
  { id: '100-stacked-bar', name: '100% stacked bar chart', iconKey: 'stacked-bar' },
  { id: '100-stacked-column', name: '100% stacked column chart', iconKey: 'stacked-column' },

  { id: 'line', name: 'Line chart', iconKey: 'line' },
  { id: 'area', name: 'Area chart', iconKey: 'area' },
  { id: 'stacked-area', name: 'Stacked area chart', iconKey: 'stacked-area' },
  { id: 'line-stacked-column', name: 'Line and stacked column chart', iconKey: 'line' },
  { id: 'line-clustered-column', name: 'Line and clustered column chart', iconKey: 'line' },
  { id: 'ribbon', name: 'Ribbon chart', iconKey: 'ribbon' },

  { id: 'waterfall', name: 'Waterfall chart', iconKey: 'waterfall' },
  { id: 'funnel', name: 'Funnel chart', iconKey: 'funnel' },
  { id: 'scatter', name: 'Scatter chart', iconKey: 'scatter' },
  { id: 'pie', name: 'Pie chart', iconKey: 'pie' },
  { id: 'donut', name: 'Donut chart', iconKey: 'donut' },
  { id: 'treemap', name: 'Treemap', iconKey: 'treemap' },

  { id: 'map', name: 'Map', iconKey: 'map' },
  { id: 'filled-map', name: 'Filled map', iconKey: 'map' },
  { id: 'shape-map', name: 'Shape map', iconKey: 'map' },
  { id: 'azure-map', name: 'Azure Map', iconKey: 'map' },
  { id: 'gauge', name: 'Gauge', iconKey: 'gauge' },
  { id: 'kpi', name: 'Card', iconKey: 'kpi' },

  { id: 'multi-row-card', name: 'Multi-row card', iconKey: 'kpi' },
  { id: 'kpi-metric', name: 'KPI', iconKey: 'kpi' },
  { id: 'slicer', name: 'Slicer', iconKey: 'slicer' },
  { id: 'table', name: 'Table', iconKey: 'table' },
  { id: 'matrix', name: 'Matrix', iconKey: 'matrix' },
  { id: 'r-script', name: 'R script visual', iconKey: 'table' },

  { id: 'python-script', name: 'Python script visual', iconKey: 'table' },
  { id: 'key-influencers', name: 'Key influencers', iconKey: 'decomp-tree' },
  { id: 'decomp-tree', name: 'Decomposition tree', iconKey: 'decomp-tree' },
  { id: 'q-and-a', name: 'Q&A', iconKey: 'q-and-a' },
  { id: 'smart-narrative', name: 'Smart narrative', iconKey: 'q-and-a' },
  { id: 'paginated-report', name: 'Paginated report', iconKey: 'table' },
];

interface EnhancedField {
  name: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'percent' | 'geo';
  isMeasure?: boolean;
  defaultAgg?: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX' | 'DISTINCT';
  suggestedVisual?: string;
}

const initialTablesData: { name: string; rowCount: number; fields: EnhancedField[] }[] = [
  {
    name: 'demo_sales',
    rowCount: 10000,
    fields: [
      { name: 'order_id', type: 'text', defaultAgg: 'DISTINCT', suggestedVisual: 'table' },
      { name: 'order_date', type: 'date', defaultAgg: 'COUNT', suggestedVisual: 'line' },
      { name: 'ship_date', type: 'date', defaultAgg: 'COUNT', suggestedVisual: 'line' },
      { name: 'customer_id', type: 'text', defaultAgg: 'DISTINCT', suggestedVisual: 'donut' },
      { name: 'customer_name', type: 'text', suggestedVisual: 'bar' },
      { name: 'customer_segment', type: 'text', suggestedVisual: 'donut' },
      { name: 'city', type: 'geo', suggestedVisual: 'map' },
      { name: 'state', type: 'geo', suggestedVisual: 'map' },
      { name: 'region', type: 'geo', suggestedVisual: 'map' },
      { name: 'category', type: 'text', suggestedVisual: 'bar' },
      { name: 'sub_category', type: 'text', suggestedVisual: 'bar' },
      { name: 'product_id', type: 'text', defaultAgg: 'DISTINCT', suggestedVisual: 'table' },
      { name: 'product_name', type: 'text', suggestedVisual: 'bar' },
      { name: 'quantity', type: 'number', isMeasure: true, defaultAgg: 'SUM', suggestedVisual: 'bar' },
      { name: 'unit_price', type: 'currency', isMeasure: true, defaultAgg: 'AVG', suggestedVisual: 'bar' },
      { name: 'discount', type: 'percent', isMeasure: true, defaultAgg: 'AVG', suggestedVisual: 'line' },
      { name: 'revenue', type: 'currency', isMeasure: true, defaultAgg: 'SUM', suggestedVisual: 'area' },
      { name: 'cost', type: 'currency', isMeasure: true, defaultAgg: 'SUM', suggestedVisual: 'bar' },
      { name: 'profit', type: 'currency', isMeasure: true, defaultAgg: 'SUM', suggestedVisual: 'kpi' },
    ],
  },
  {
    name: 'demo_customers',
    rowCount: 2000,
    fields: [
      { name: 'customer_id', type: 'text', defaultAgg: 'DISTINCT', suggestedVisual: 'table' },
      { name: 'name', type: 'text', suggestedVisual: 'bar' },
      { name: 'segment', type: 'text', suggestedVisual: 'donut' },
      { name: 'city', type: 'geo', suggestedVisual: 'map' },
      { name: 'region', type: 'geo', suggestedVisual: 'map' },
      { name: 'lifetime_value', type: 'currency', isMeasure: true, defaultAgg: 'SUM', suggestedVisual: 'kpi' },
    ],
  },
  {
    name: 'demo_products',
    rowCount: 500,
    fields: [
      { name: 'product_id', type: 'text', defaultAgg: 'DISTINCT', suggestedVisual: 'table' },
      { name: 'name', type: 'text', suggestedVisual: 'bar' },
      { name: 'category', type: 'text', suggestedVisual: 'bar' },
      { name: 'price', type: 'currency', isMeasure: true, defaultAgg: 'AVG', suggestedVisual: 'bar' },
    ],
  },
];

export function DesktopPanes() {
  const {
    panesOpen,
    togglePane,
    addVisual,
    selectedVisualId,
    selectedTable,
    setSelectedTable,
    hasDataLoaded,
    setHasDataLoaded,
    selectedField,
    setSelectedField,
    applyFieldToVisual,
    customMeasures,
    customTables,
  } = useDesktopStore();

  // Fetch real uploaded datasets from backend
  const { data: serverDatasets } = useQuery({
    queryKey: ['server-datasets-list'],
    queryFn: async () => {
      try {
        const res = await api.get('/api/datasets/');
        return res.data?.items || [];
      } catch (err) {
        console.error('Failed to fetch datasets:', err);
        return [];
      }
    },
    staleTime: 5000,
  });

  const tablesData = useMemo(() => {
    const serverTables = (serverDatasets || []).map((d: any) => {
      const rawCols = d.columns_metadata || [];
      const fields: EnhancedField[] = rawCols.map((col: any) => {
        const colName = typeof col === 'string' ? col : col.name || String(col);
        const colDtype = (typeof col === 'object' && col.dtype ? String(col.dtype) : '').toLowerCase();

        let type: EnhancedField['type'] = 'text';
        let isMeasure = false;
        let defaultAgg: EnhancedField['defaultAgg'] = 'COUNT';
        let suggestedVisual = 'bar';

        if (
          colDtype.includes('int') ||
          colDtype.includes('float') ||
          colDtype.includes('double') ||
          colDtype.includes('numeric') ||
          colDtype.includes('decimal') ||
          colDtype.includes('real')
        ) {
          if (
            colName.toLowerCase().includes('inr') ||
            colName.toLowerCase().includes('price') ||
            colName.toLowerCase().includes('cost') ||
            colName.toLowerCase().includes('sales') ||
            colName.toLowerCase().includes('profit') ||
            colName.toLowerCase().includes('revenue') ||
            colName.toLowerCase().includes('amount')
          ) {
            type = 'currency';
          } else if (
            colName.toLowerCase().includes('pct') ||
            colName.toLowerCase().includes('percent') ||
            colName.toLowerCase().includes('discount') ||
            colName.toLowerCase().includes('rate')
          ) {
            type = 'percent';
          } else {
            type = 'number';
          }
          isMeasure = true;
          defaultAgg = 'SUM';
          suggestedVisual = 'bar';
        } else if (
          colDtype.includes('date') ||
          colDtype.includes('time') ||
          colName.toLowerCase().includes('date')
        ) {
          type = 'date';
          suggestedVisual = 'line';
        } else if (['city', 'state', 'country', 'region'].some((k) => colName.toLowerCase().includes(k))) {
          type = 'geo';
          suggestedVisual = 'map';
        }

        return {
          name: colName,
          type,
          isMeasure,
          defaultAgg,
          suggestedVisual,
        };
      });

      return {
        name: d.name || d.file_name || 'Dataset',
        tableName: d.duckdb_table_name || d.name,
        rowCount: d.row_count || 0,
        fields,
      };
    });

    const combined = [
      ...serverTables,
      ...initialTablesData.filter(
        (it) => !serverTables.some((st: any) => st.name === it.name || st.tableName === it.name)
      ),
      ...(customTables || []),
    ];

    return combined.map((tbl: any) => {
      const extraMeasures = (customMeasures || [])
        .filter((m) => m.table === tbl.name)
        .map((m) => ({
          name: m.name,
          type: 'currency' as const,
          isMeasure: true,
          defaultAgg: 'SUM' as const,
          suggestedVisual: 'kpi',
        }));
      return {
        ...tbl,
        fields: [...tbl.fields, ...extraMeasures],
      };
    });
  }, [serverDatasets, customTables, customMeasures]);

  const [searchData, setSearchData] = useState('');
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({ demo_sales: true });
  const [activeVisualTab, setActiveVisualTab] = useState<'build' | 'format'>('build');
  const [crossReport, setCrossReport] = useState(false);
  const [keepAllFilters, setKeepAllFilters] = useState(true);

  const toggleTableExpand = (tableName: string) => {
    setExpandedTables((prev) => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  return (
    <div className="flex h-full select-none shrink-0 z-20 border-l border-[#e1dfdd] dark:border-[#323130] bg-[#faf9f8] dark:bg-[#1f1e1d] text-[#201f1e] dark:text-[#f3f2f1] text-xs">
      {/* 1. Filters Pane */}
      {panesOpen.filters ? (
        <div className="w-56 border-r border-[#e1dfdd] dark:border-[#323130] flex flex-col bg-[#faf9f8] dark:bg-[#1f1e1d]">
          <div className="flex items-center justify-between p-2.5 border-b border-[#e1dfdd] dark:border-[#323130] font-semibold">
            <span>Filters</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => togglePane('filters')}
                className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#605e5c]"
                title="Collapse"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="p-3 space-y-4 overflow-y-auto flex-1">
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d]">
                Filters on this visual
              </span>
              <div className="p-2 border border-dashed rounded bg-white dark:bg-[#252423] text-[10px] text-[#8a8886] text-center">
                Add data fields here
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d]">
                Filters on this page
              </span>
              <div className="p-2 border border-dashed rounded bg-white dark:bg-[#252423] text-[10px] text-[#8a8886] text-center">
                Add data fields here
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d]">
                Filters on all pages
              </span>
              <div className="p-2 border border-dashed rounded bg-white dark:bg-[#252423] text-[10px] text-[#8a8886] text-center">
                Add data fields here
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => togglePane('filters')}
          className="w-7 h-full flex flex-col items-center justify-start pt-4 border-r border-[#e1dfdd] dark:border-[#323130] hover:bg-black/5 dark:hover:bg-white/5 text-[#605e5c]"
          title="Expand Filters"
        >
          <ChevronLeft className="h-3.5 w-3.5 mb-2" />
          <span className="rotate-90 text-[11px] font-medium tracking-wide">Filters</span>
        </button>
      )}

      {/* 2. Visualizations Pane */}
      {panesOpen.visualizations ? (
        <div className="w-64 border-r border-[#e1dfdd] dark:border-[#323130] flex flex-col bg-[#faf9f8] dark:bg-[#1f1e1d]">
          <div className="flex items-center justify-between p-2.5 border-b border-[#e1dfdd] dark:border-[#323130] font-semibold">
            <span>Visualizations</span>
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => togglePane('visualizations')}
                className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#605e5c]"
                title="Collapse"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => togglePane('visualizations')}
                className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#605e5c]"
                title="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Build Visual / Format Visual icon tab switcher */}
          <div className="flex items-center border-b border-[#e1dfdd] dark:border-[#323130] bg-white dark:bg-[#252423] px-2 py-1 gap-1">
            <button
              onClick={() => setActiveVisualTab('build')}
              className={`p-1.5 rounded flex items-center gap-1.5 text-[11px] font-medium ${
                activeVisualTab === 'build'
                  ? 'bg-[#f3f2f1] dark:bg-[#323130] text-[#107c41] dark:text-emerald-400 font-semibold'
                  : 'text-[#605e5c] hover:bg-black/5'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Build visual</span>
            </button>
            <button
              onClick={() => setActiveVisualTab('format')}
              className={`p-1.5 rounded flex items-center gap-1.5 text-[11px] font-medium ${
                activeVisualTab === 'format'
                  ? 'bg-[#f3f2f1] dark:bg-[#323130] text-[#107c41] dark:text-emerald-400 font-semibold'
                  : 'text-[#605e5c] hover:bg-black/5'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span>Format visual</span>
            </button>
          </div>

          <div className="p-3 space-y-4 overflow-y-auto flex-1">
            {/* 30+ Visual Icons Grid (Matches Power BI Desktop with Memoized SVGs) */}
            <div className="space-y-1">
              <div className="grid grid-cols-6 gap-1 p-1 bg-white dark:bg-[#252423] border border-[#e1dfdd] dark:border-[#323130] rounded-xs">
                {visualIcons.map((v) => {
                  const IconComp = VISUAL_ICON_COMPONENTS[v.iconKey] || BarChart3;
                  return (
                    <button
                      key={v.id}
                      onClick={() => addVisual(v.id)}
                      className="h-7 w-7 flex items-center justify-center rounded hover:bg-amber-500/15 hover:border hover:border-amber-500/50 p-1 transition-all active:scale-95"
                      title={v.name}
                    >
                      <IconComp size={15} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field Wells / Buckets (Values, Drill through matching screenshot) */}
            <div className="space-y-4 pt-2 border-t border-[#e1dfdd] dark:border-[#323130]">
              {/* Values */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d]">
                  Values
                </span>
                <div className="p-2 border border-dashed border-[#c8c6c4] dark:border-[#3b3a39] rounded bg-white dark:bg-[#252423] text-[11px] text-[#8a8886] text-center">
                  {selectedField ? (
                    <span className="font-medium text-[#107c41] dark:text-emerald-400">
                      {selectedField.field} ({selectedField.table})
                    </span>
                  ) : (
                    'Add data fields here'
                  )}
                </div>
              </div>

              {/* Drill through */}
              <div className="space-y-2 pt-1 border-t border-[#e1dfdd] dark:border-[#323130]">
                <span className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d]">
                  Drill through
                </span>

                <div className="flex items-center justify-between py-0.5">
                  <span className="text-[11px] text-[#201f1e] dark:text-[#f3f2f1]">Cross-report</span>
                  <Switch
                    checked={crossReport}
                    onCheckedChange={setCrossReport}
                    className="scale-75 data-[state=checked]:bg-[#107c41]"
                  />
                </div>

                <div className="flex items-center justify-between py-0.5">
                  <span className="text-[11px] text-[#201f1e] dark:text-[#f3f2f1]">Keep all filters</span>
                  <Switch
                    checked={keepAllFilters}
                    onCheckedChange={setKeepAllFilters}
                    className="scale-75 data-[state=checked]:bg-[#107c41]"
                  />
                </div>

                <div className="p-2 border border-dashed border-[#c8c6c4] dark:border-[#3b3a39] rounded bg-white dark:bg-[#252423] text-[11px] text-[#8a8886] text-center">
                  Add drill-through fields here
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => togglePane('visualizations')}
          className="w-7 h-full flex flex-col items-center justify-start pt-4 border-r border-[#e1dfdd] dark:border-[#323130] hover:bg-black/5 dark:hover:bg-white/5 text-[#605e5c]"
          title="Expand Visualizations"
        >
          <ChevronLeft className="h-3.5 w-3.5 mb-2" />
          <span className="rotate-90 text-[11px] font-medium tracking-wide">Visualizations</span>
        </button>
      )}

      {/* 3. Data Pane */}
      {panesOpen.data ? (
        <div className="w-68 flex flex-col bg-[#faf9f8] dark:bg-[#1f1e1d]">
          <div className="flex items-center justify-between p-2.5 border-b border-[#e1dfdd] dark:border-[#323130] font-semibold">
            <div className="flex items-center gap-1.5">
              <span>Data</span>
              <span className="px-1.5 py-0.2 text-[9px] bg-emerald-500/10 text-emerald-500 rounded font-mono font-normal">
                DuckDB
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => togglePane('data')}
                className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#605e5c]"
                title="Collapse"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Search Box */}
          <div className="p-2 border-b border-[#e1dfdd] dark:border-[#323130]">
            <div className="flex items-center bg-white dark:bg-[#252423] border border-[#e1dfdd] dark:border-[#323130] rounded px-2 h-6 text-xs">
              <Search className="h-3 w-3 text-[#8a8886] mr-1.5 shrink-0" />
              <input
                placeholder="Search fields or measures..."
                value={searchData}
                onChange={(e) => setSearchData(e.target.value)}
                className="bg-transparent text-[11px] outline-none w-full placeholder-[#8a8886]"
              />
            </div>
          </div>

          {/* Tables and Expandable Column Tree */}
          <div className="p-2 space-y-2 overflow-y-auto flex-1 text-xs">
            {tablesData.map((tbl) => {
              const isExpanded = !!expandedTables[tbl.name];
              const filteredFields = tbl.fields.filter((f) =>
                f.name.toLowerCase().includes(searchData.toLowerCase())
              );

              return (
                <div key={tbl.name} className="space-y-1">
                  <div
                    onClick={() => {
                      const targetTable = (tbl as any).tableName || tbl.name;
                      setSelectedTable(targetTable);
                      setHasDataLoaded(true);
                      toggleTableExpand(tbl.name);
                    }}
                    className={`flex items-center justify-between p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer font-semibold ${
                      selectedTable === ((tbl as any).tableName || tbl.name) || selectedTable === tbl.name
                        ? 'text-[#107c41] dark:text-emerald-400 bg-emerald-500/10'
                        : 'text-[#201f1e] dark:text-[#f3f2f1]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 text-[#605e5c]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-[#605e5c]" />
                      )}
                      <TableIcon className="h-3.5 w-3.5 text-blue-500" />
                      <span>{tbl.name}</span>
                    </div>
                    <span className="text-[10px] text-[#8a8886] font-mono">
                      {tbl.rowCount.toLocaleString()}
                    </span>
                  </div>

                  {/* Columns list */}
                  {isExpanded && (
                    <div className="pl-5 space-y-0.5">
                      {filteredFields.map((f) => {
                        const isSelected =
                          selectedField?.table === tbl.name && selectedField?.field === f.name;

                        return (
                          <div
                            key={f.name}
                            onClick={() => applyFieldToVisual(tbl.name, f.name, f.isMeasure)}
                            className={`flex items-center justify-between p-1 rounded cursor-pointer transition-colors text-[11px] ${
                              isSelected
                                ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                                : 'text-[#605e5c] dark:text-[#a19f9d] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#201f1e] dark:hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              {f.isMeasure ? (
                                <FieldMeasureIcon size={12} />
                              ) : f.type === 'currency' ? (
                                <FieldCurrencyIcon size={11} />
                              ) : f.type === 'percent' ? (
                                <FieldPercentIcon size={11} />
                              ) : f.type === 'geo' ? (
                                <FieldGeoIcon size={11} />
                              ) : f.type === 'date' ? (
                                <FieldDateIcon size={12} />
                              ) : (
                                <FieldTextIcon size={10} />
                              )}
                              <span className="truncate">{f.name}</span>
                            </div>

                            {/* Aggregation & Suggested Visual badge */}
                            <div className="flex items-center gap-1 shrink-0">
                              {f.defaultAgg && (
                                <span className="text-[8px] px-1 py-0.2 rounded bg-black/10 dark:bg-white/10 text-muted-foreground font-mono">
                                  {f.defaultAgg}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <button
          onClick={() => togglePane('data')}
          className="w-7 h-full flex flex-col items-center justify-start pt-4 hover:bg-black/5 dark:hover:bg-white/5 text-[#605e5c]"
          title="Expand Data"
        >
          <ChevronLeft className="h-3.5 w-3.5 mb-2" />
          <span className="rotate-90 text-[11px] font-medium tracking-wide">Data</span>
        </button>
      )}
    </div>
  );
}

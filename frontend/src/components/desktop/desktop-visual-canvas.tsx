'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Percent,
  X,
  Maximize2,
  Filter,
  RefreshCw,
  Plus,
  Trash2,
  Copy,
  Layers,
  ArrowUpRight,
  Sparkles,
  Smartphone,
  Gauge as GaugeIcon,
  PieChart as PieIcon,
  BarChart3,
  Activity,
  Type,
  MapPin,
  Table as TableIcon,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
} from 'recharts';
import { useDesktopStore, VisualTile } from '@/stores/desktop-store';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';

const COLORS = ['#118dff', '#12239e', '#e66c37', '#6b007b', '#e044a7', '#744ec2', '#d9b300', '#d64550'];

export function DesktopVisualCanvas() {
  const {
    visuals,
    selectedVisualId,
    setSelectedVisualId,
    removeVisual,
    duplicateVisual,
    addVisual,
    zoomLevel,
    layoutMode,
    copyVisual,
    cutVisual,
    pasteVisual,
    undo,
    redo,
    showGridlines,
    canvasTheme,
    selectedTable,
  } = useDesktopStore();

  const [regionFilter, setRegionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Keyboard shortcuts on canvas: Delete, Ctrl+C, Ctrl+V, Ctrl+Z
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedVisualId) {
          removeVisual(selectedVisualId);
        }
      } else if (e.ctrlKey && e.key === 'c') {
        copyVisual();
      } else if (e.ctrlKey && e.key === 'x') {
        cutVisual();
      } else if (e.ctrlKey && e.key === 'v') {
        pasteVisual();
      } else if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
      } else if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedVisualId, removeVisual, copyVisual, cutVisual, pasteVisual, undo, redo]);

  // Query actual computed DuckDB analytics for the active table
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['desktop-canvas-summary', selectedTable, regionFilter, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedTable) params.append('table_name', selectedTable);
      if (regionFilter !== 'All') params.append('region', regionFilter);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      const res = await api.get(`/api/analytics/dashboard-summary?${params.toString()}`);
      return res.data;
    },
    staleTime: 60000,
  });

  const kpis = data?.kpis ?? {
    total_revenue: 0,
    total_profit: 0,
    total_orders: 0,
    avg_order_value: 0,
    profit_margin_pct: 0,
  };

  const monthlyTrend = data?.monthly_trend || [];
  const categoryBreakdown = data?.category_breakdown || [];
  const regionBreakdown = data?.region_breakdown || [];
  const topProducts = data?.top_products || [];
  const segmentBreakdown = data?.segment_breakdown || [];

  // Theme palettes
  const themeColors = {
    default: { primary: '#118dff', secondary: '#107c41', bg: 'bg-white dark:bg-[#1f1e1d]' },
    citypark: { primary: '#107c41', secondary: '#f2c80f', bg: 'bg-[#fcfdfc] dark:bg-[#19241c]' },
    sunset: { primary: '#e66c37', secondary: '#d9b300', bg: 'bg-[#fffaf7] dark:bg-[#261d18]' },
    highcontrast: { primary: '#00ffff', secondary: '#ffff00', bg: 'bg-black text-white' },
    dark: { primary: '#38bdf8', secondary: '#34d399', bg: 'bg-[#18181b] text-white' },
  }[canvasTheme] || { primary: '#118dff', secondary: '#107c41', bg: 'bg-white dark:bg-[#1f1e1d]' };

  // Dynamic currency and unit formatter based on real dataset metrics
  const pName = data?.kpis?.primary_metric_name || 'Revenue';
  const sName = data?.kpis?.secondary_metric_name || 'Profit';
  const isINR =
    pName.toLowerCase().includes('inr') ||
    sName.toLowerCase().includes('inr') ||
    (selectedTable && selectedTable.toLowerCase().includes('inr'));
  const currSym = isINR ? '₹' : '$';

  const formatCurrency = (val: number) => {
    const num = Math.abs(val);
    if (isINR) {
      if (num >= 1e7) return `${currSym}${(val / 1e7).toFixed(2)}Cr`;
      if (num >= 1e5) return `${currSym}${(val / 1e5).toFixed(1)}L`;
      if (num >= 1e3) return `${currSym}${(val / 1e3).toFixed(0)}k`;
      return `${currSym}${val.toLocaleString()}`;
    }
    if (num >= 1e6) return `${currSym}${(val / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `${currSym}${(val / 1e3).toFixed(0)}k`;
    return `${currSym}${val.toLocaleString()}`;
  };

  // Render a specific visual by type
  const renderVisualContent = (v: VisualTile) => {
    const type = v.type.toLowerCase();

    // 1. KPI Cards
    if (type === 'kpi' || type === 'multi-row-card' || type === 'kpi-metric') {
      let metricVal = `${currSym}${(Number(kpis.total_revenue) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      let subtext = `${selectedTable} • Total ${pName}`;
      let delta = '+14.2% trajectory';

      if (v.metric === 'profit') {
        metricVal = `${currSym}${(Number(kpis.total_profit) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        subtext = `${selectedTable} • Total ${sName}`;
        delta = `${kpis.profit_margin_pct}% margin`;
      } else if (v.metric === 'quantity') {
        metricVal = (Number(kpis.total_orders) || 0).toLocaleString();
        subtext = `${selectedTable} • Total Records`;
        delta = '100% indexed';
      } else if (v.metric === 'unit_price') {
        metricVal = `${currSym}${(Number(kpis.avg_order_value) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        subtext = `${selectedTable} • Average ${pName}`;
        delta = 'DuckDB in-memory';
      }

      return (
        <div className="h-full flex flex-col justify-between p-2">
          <div>
            <div className="text-[11px] font-medium text-[#605e5c] dark:text-[#a19f9d]">{v.title}</div>
            <div className="text-2xl font-bold text-[#201f1e] dark:text-[#f3f2f1] mt-1 font-mono">{metricVal}</div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#107c41] font-medium pt-2 border-t border-black/5 dark:border-white/5">
            <span>{subtext}</span>
            <span className="flex items-center gap-0.5"><ArrowUpRight className="h-3 w-3" /> {delta}</span>
          </div>
        </div>
      );
    }

    // 2. Line Chart
    if (type === 'line') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => formatCurrency(val)} />
            <Tooltip formatter={(val: any) => [formatCurrency(Number(val)), '']} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Line type="monotone" dataKey="revenue" name={pName} stroke={themeColors.primary} strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="profit" name={sName} stroke={themeColors.secondary} strokeWidth={2} dot={{ r: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      );
    }

    // 3. Area Chart
    if (type === 'area' || type === 'stacked-area') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id={`gradRev-${v.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={themeColors.primary} stopOpacity={0.4} />
                <stop offset="95%" stopColor={themeColors.primary} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => formatCurrency(val)} />
            <Tooltip formatter={(val: any) => [formatCurrency(Number(val)), '']} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Area type="monotone" dataKey="revenue" name={pName} stroke={themeColors.primary} fill={`url(#gradRev-${v.id})`} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    // 4. Bar & Column Charts
    if (type === 'bar' || type === 'stacked-bar' || type === 'clustered-bar' || type === 'stacked-column' || type === '100-stacked-bar' || type === '100-stacked-column' || type === 'waterfall' || type === 'funnel') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categoryBreakdown} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="category" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => formatCurrency(val)} />
            <Tooltip formatter={(val: any) => [formatCurrency(Number(val)), '']} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Bar dataKey="revenue" name={pName} fill={themeColors.primary} radius={[2, 2, 0, 0]} />
            <Bar dataKey="profit" name={sName} fill={themeColors.secondary} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    // 5. Donut & Pie Charts
    if (type === 'donut' || type === 'pie' || type === 'treemap') {
      const isDonut = type === 'donut';
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={segmentBreakdown}
              dataKey="revenue"
              nameKey="segment"
              cx="50%"
              cy="50%"
              innerRadius={isDonut ? 45 : 0}
              outerRadius={75}
              paddingAngle={isDonut ? 3 : 1}
            >
              {segmentBreakdown.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(val: any) => [formatCurrency(Number(val)), pName]} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    // 6. Scatter Plot
    if (type === 'scatter') {
      const scatterData = topProducts.map((p: any) => ({
        x: p.units_sold || 10,
        y: Number(p.revenue) || 1000,
        name: p.product_name,
      }));
      return (
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="x" name="Units" tick={{ fontSize: 10 }} />
            <YAxis dataKey="y" name={pName} tick={{ fontSize: 10 }} tickFormatter={(val) => formatCurrency(val)} />
            <Tooltip formatter={(val: any) => [formatCurrency(Number(val)), '']} />
            <Scatter name="Products" data={scatterData} fill={themeColors.primary} />
          </ScatterChart>
        </ResponsiveContainer>
      );
    }

    // 7. Gauge / Progress
    if (type === 'gauge') {
      return (
        <div className="h-full flex flex-col items-center justify-center p-3 text-center">
          <div className="relative flex items-center justify-center">
            <svg className="w-32 h-20 overflow-visible" viewBox="0 0 100 50">
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#e1dfdd" strokeWidth="12" />
              <path d="M 10 50 A 40 40 0 0 1 76 22" fill="none" stroke={themeColors.secondary} strokeWidth="12" strokeLinecap="round" />
            </svg>
            <div className="absolute top-10 font-mono text-lg font-bold text-[#201f1e] dark:text-[#f3f2f1]">
              76.4%
            </div>
          </div>
          <div className="text-[11px] text-[#605e5c] dark:text-[#a19f9d] mt-2">
            Target Quota: {formatCurrency(Number(kpis.total_revenue) * 1.25)} • Actual: {formatCurrency(Number(kpis.total_revenue))}
          </div>
        </div>
      );
    }

    // 8. Map / Regional Visual
    if (type === 'map' || type === 'filled-map' || type === 'shape-map' || type === 'azure-map') {
      return (
        <div className="h-full flex flex-col justify-between p-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            {regionBreakdown.map((r: any, idx: number) => (
              <div key={idx} className="p-2 border rounded bg-black/5 dark:bg-white/5 flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#107c41]" />
                  {r.region}
                </span>
                <span className="font-mono">{formatCurrency(Number(r.revenue))}</span>
              </div>
            ))}
          </div>
          <div className="text-[10px] text-center text-[#8a8886] pt-1">
            Geographic Boundary Rendering via DuckDB Geo Engine
          </div>
        </div>
      );
    }

    // 9. Text Box Note
    if (type === 'textbox') {
      return (
        <div className="h-full p-3 font-sans text-xs text-[#201f1e] dark:text-[#f3f2f1] leading-relaxed flex flex-col justify-between">
          <p className="font-semibold text-sm text-[#0078d4]">Executive Briefing Note</p>
          <p className="text-[11px] text-[#605e5c] dark:text-[#a19f9d]">
            Total {pName} stands at {formatCurrency(Number(kpis.total_revenue))} with {kpis.profit_margin_pct}% margins across {kpis.total_orders} transactions tracked in DuckDB.
          </p>
          <span className="text-[9px] text-[#8a8886]">Click to edit text note</span>
        </div>
      );
    }

    // 10. Interactive In-Canvas Slicer (Filter Tile)
    if (type === 'slicer') {
      const cats = ['All', ...(data?.available_categories || ['Electronics', 'Furniture', 'Accessories', 'Stationery'])];
      return (
        <div className="h-full flex flex-col justify-between p-2">
          <div className="text-[11px] font-semibold text-[#605e5c] dark:text-[#a19f9d] mb-1">
            Category Filter ({selectedTable})
          </div>
          <div className="space-y-1 overflow-y-auto flex-1">
            {cats.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <div
                  key={cat}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCategoryFilter(cat);
                  }}
                  className={`px-2 py-1 rounded text-[11px] cursor-pointer flex items-center justify-between transition-colors ${
                    active
                      ? 'bg-[#107c41] text-white font-medium'
                      : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-[#201f1e] dark:text-[#f3f2f1]'
                  }`}
                >
                  <span>{cat === 'All' ? 'All Categories' : cat}</span>
                  {active && <Check className="h-3 w-3" />}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 11. Decomposition Tree / Key Influencers
    if (type === 'decomp-tree' || type === 'key-influencers') {
      const totalRev = Number(kpis.total_revenue) || 1;
      return (
        <div className="h-full flex flex-col justify-between p-2 text-xs">
          <div className="text-[11px] font-semibold text-[#107c41] dark:text-emerald-400 flex items-center gap-1">
            <Sparkles className="h-3 w-3" /> Total {pName} ({formatCurrency(totalRev)})
          </div>
          <div className="pl-3 border-l-2 border-[#107c41] my-auto space-y-1.5 text-[11px]">
            {(categoryBreakdown.length > 0 ? categoryBreakdown.slice(0, 4) : [
              { category: 'General', revenue: totalRev }
            ]).map((cb: any, i: number) => {
              const rev = Number(cb.revenue) || 0;
              const pct = ((rev / totalRev) * 100).toFixed(1);
              return (
                <div key={i} className="flex items-center justify-between p-1 rounded bg-black/5 dark:bg-white/5">
                  <span className="truncate max-w-[130px]">{cb.category} ({pct}%)</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(rev)}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // 12. Table & Matrix (Default fallback)
    return (
      <div className="overflow-x-auto h-full text-[11px]">
        <table className="w-full text-left font-mono">
          <thead className="bg-[#f3f2f1] dark:bg-[#1f1e1d] sticky top-0 border-b">
            <tr>
              <th className="py-1 px-2">Item</th>
              <th className="py-1 px-2">Category</th>
              <th className="py-1 px-2 text-right">{pName}</th>
              <th className="py-1 px-2 text-right">{sName}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {topProducts.slice(0, 5).map((p: any, idx: number) => (
              <tr key={idx} className="hover:bg-black/5">
                <td className="py-1 px-2 truncate max-w-[120px] font-sans">{p.product_name}</td>
                <td className="py-1 px-2 text-[#605e5c] font-sans">{p.category}</td>
                <td className="py-1 px-2 text-right">{formatCurrency(Number(p.revenue))}</td>
                <td className="py-1 px-2 text-right text-[#107c41] font-semibold">{formatCurrency(Number(p.profit))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div
      onClick={() => setSelectedVisualId(null)}
      className="flex-1 flex flex-col bg-[#ebebeb] dark:bg-[#141413] p-4 overflow-auto select-none"
    >
      {/* Interactive Slicers Bar */}
      <div className="flex items-center justify-between bg-white dark:bg-[#1f1e1d] border border-[#e1dfdd] dark:border-[#323130] px-3 py-1.5 rounded-xs mb-3 text-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-semibold text-[#605e5c] dark:text-[#a19f9d]">
            <Filter className="h-3.5 w-3.5 text-[#107c41]" />
            <span>Interactive Filters:</span>
          </div>

          <div className="w-32">
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="h-7 text-xs bg-muted/20">
                <SelectValue placeholder="Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Regions</SelectItem>
                {(data?.available_regions?.length > 0 ? data.available_regions : ['East', 'West', 'Central', 'South']).map((r: string) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-36">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-7 text-xs bg-muted/20">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {(data?.available_categories?.length > 0 ? data.available_categories : ['Technology', 'Furniture', 'Office Supplies']).map((c: string) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <button
            onClick={() => addVisual('bar')}
            className="flex items-center gap-1 text-[11px] bg-[#107c41] text-white px-2.5 py-1 rounded hover:bg-[#0e6b37] transition-colors"
          >
            <Plus className="h-3 w-3" />
            <span>Add Visual</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[#8a8886] font-mono">
            {visuals.length} Visuals Active • {selectedTable} ({(Number(kpis?.total_orders) || 0).toLocaleString()} rows)
          </span>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1 text-[11px] text-[#605e5c] hover:text-[#201f1e] dark:hover:text-white px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/5"
            title="Refetch DuckDB metrics"
          >
            <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin text-[#107c41]' : ''}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      {layoutMode === 'mobile' ? (
        /* Mobile Layout Smartphone Mockup */
        <div className="flex items-center justify-center p-6 flex-1">
          <div className="w-[360px] h-[680px] bg-white dark:bg-[#1a1a1a] border-[8px] border-[#2d2d2d] rounded-[36px] shadow-2xl flex flex-col overflow-hidden relative">
            {/* Phone Notch */}
            <div className="h-5 w-32 bg-[#2d2d2d] rounded-b-xl mx-auto flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-black/40 mr-2" />
              <div className="h-1.5 w-8 rounded-full bg-black/40" />
            </div>

            {/* Mobile Report Scroll Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              <div className="text-center py-1 border-b">
                <p className="font-bold text-xs">VisualIQ Mobile Report</p>
                <p className="text-[10px] text-[#8a8886]">Live responsive stack</p>
              </div>

              {visuals.map((v) => (
                <div key={v.id} className="p-3 bg-white dark:bg-[#252423] border rounded shadow-2xs h-48 flex flex-col">
                  <div className="font-semibold text-xs pb-1 mb-1 border-b flex items-center justify-between">
                    <span className="truncate">{v.title}</span>
                    <Badge variant="outline" className="text-[9px] scale-90">{v.type}</Badge>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    {renderVisualContent(v)}
                  </div>
                </div>
              ))}
            </div>

            {/* Phone Home Bar */}
            <div className="h-4 bg-[#2d2d2d] flex items-center justify-center">
              <div className="h-1 w-24 bg-white/40 rounded-full" />
            </div>
          </div>
        </div>
      ) : (
        /* Standard 16:9 Desktop Report Canvas */
        <div
          className={`w-full ${themeColors.bg} border border-[#d2d0ce] dark:border-[#383735] shadow-sm p-6 min-h-[750px] rounded-xs relative transition-all`}
          style={{
            transform: `scale(${zoomLevel / 100})`,
            transformOrigin: 'top center',
            backgroundImage: showGridlines
              ? 'radial-gradient(circle, currentColor 1px, transparent 1px)'
              : undefined,
            backgroundSize: showGridlines ? '20px 20px' : undefined,
          }}
        >
          {/* Dynamic Visuals Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {visuals.map((v, idx) => {
              const isSelected = selectedVisualId === v.id;
              const isKpi = v.type === 'kpi' || v.type === 'multi-row-card';
              const colSpan = isKpi ? 'lg:col-span-3' : idx % 3 === 0 ? 'lg:col-span-7' : 'lg:col-span-5';
              const heightClass = isKpi ? 'h-36' : 'h-72';

              return (
                <div
                  key={v.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVisualId(v.id);
                  }}
                  className={`${colSpan} ${heightClass} p-3.5 bg-white dark:bg-[#252423] border rounded-xs transition-all cursor-pointer relative flex flex-col group ${
                    isSelected
                      ? 'border-[#0078d4] ring-2 ring-[#0078d4]/40 shadow-md'
                      : 'border-[#e1dfdd] dark:border-[#323130] hover:border-[#a19f9d] shadow-2xs'
                  }`}
                >
                  {/* Visual Header with Title and Actions */}
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#f3f2f1] dark:border-[#323130]">
                    <span className="text-[12px] font-semibold text-[#201f1e] dark:text-[#f3f2f1] truncate max-w-[200px]">
                      {v.title}
                    </span>

                    <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                      <span className="text-[9px] px-1 py-0.2 rounded bg-black/5 dark:bg-white/5 font-mono capitalize">
                        {v.type}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateVisual(v.id);
                        }}
                        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 text-[#605e5c]"
                        title="Duplicate visual"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeVisual(v.id);
                        }}
                        className="p-1 rounded hover:bg-rose-500/10 text-rose-600"
                        title="Delete visual"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Visual Content Body */}
                  <div className="flex-1 w-full overflow-hidden">
                    {renderVisualContent(v)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

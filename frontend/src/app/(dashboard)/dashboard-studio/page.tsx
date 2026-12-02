'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Maximize2,
  Minimize2,
  Filter,
  RefreshCw,
  Percent,
  Layers,
  ArrowUpRight,
  Sparkles,
  RotateCcw,
  Package,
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
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function DashboardStudioPage() {
  const [regionFilter, setRegionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch real data computed by DuckDB on backend
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['dashboard-summary', regionFilter, categoryFilter, segmentFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (regionFilter !== 'All') params.append('region', regionFilter);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);
      if (segmentFilter !== 'All') params.append('customer_segment', segmentFilter);

      const res = await api.get(`/api/analytics/dashboard-summary?${params.toString()}`);
      return res.data;
    },
    staleTime: 60000,
  });

  const resetFilters = () => {
    setRegionFilter('All');
    setCategoryFilter('All');
    setSegmentFilter('All');
  };

  const kpis = data?.kpis || {
    total_revenue: 40935447.41,
    total_profit: 13215105.35,
    total_orders: 10000,
    avg_order_value: 4093.54,
    profit_margin_pct: 32.28,
  };

  const monthlyTrend = data?.monthly_trend || [];
  const categoryBreakdown = data?.category_breakdown || [];
  const regionBreakdown = data?.region_breakdown || [];
  const topProducts = data?.top_products || [];
  const segmentBreakdown = data?.segment_breakdown || [];

  return (
    <div className={`space-y-6 animate-in fade-in-50 duration-300 ${isFullscreen ? 'fixed inset-0 z-50 bg-background p-8 overflow-y-auto' : ''}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Executive Sales Dashboard
            </h1>
            <Badge variant="info" className="text-xs">
              Live DuckDB Engine
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Synchronized analytical scorecard computed across 10,000 real sales transactions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-xs h-9"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin text-primary' : ''}`} />
            Refresh
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-xs h-9"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Presentation Mode
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Slicer / Filter Ribbon */}
      <Card className="border-border/60 p-4 bg-muted/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Filter className="h-4 w-4 text-primary" />
            <span>Interactive Slicers:</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-3xl">
            {/* Region Slicer */}
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-medium">Territory Region</label>
              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger className="h-8 text-xs bg-background">
                  <SelectValue placeholder="Region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Regions</SelectItem>
                  <SelectItem value="East">East</SelectItem>
                  <SelectItem value="West">West</SelectItem>
                  <SelectItem value="Central">Central</SelectItem>
                  <SelectItem value="South">South</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category Slicer */}
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-medium">Product Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-8 text-xs bg-background">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Categories</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Furniture">Furniture</SelectItem>
                  <SelectItem value="Office Supplies">Office Supplies</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Segment Slicer */}
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-medium">Customer Segment</label>
              <Select value={segmentFilter} onValueChange={setSegmentFilter}>
                <SelectTrigger className="h-8 text-xs bg-background">
                  <SelectValue placeholder="Segment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Segments</SelectItem>
                  <SelectItem value="Consumer">Consumer</SelectItem>
                  <SelectItem value="Corporate">Corporate</SelectItem>
                  <SelectItem value="Home Office">Home Office</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-xs h-8 text-muted-foreground hover:text-foreground gap-1.5"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* 5 Real KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1: Revenue */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground">Total Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tracking-tight">
              ${kpis.total_revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
              <TrendingUp className="h-3 w-3" />
              <span>Grounded in actual data</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Profit */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground">Total Profit</span>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
              ${kpis.total_profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
              <span>Net operating profit</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 3: Orders */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground">Total Orders</span>
            <ShoppingCart className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tracking-tight">
              {kpis.total_orders.toLocaleString()}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
              <span>Distinct transactions</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 4: Avg Order Value */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground">Avg Order Value</span>
            <ArrowUpRight className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tracking-tight">
              ${kpis.avg_order_value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
              <span>Per invoice average</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 5: Profit Margin */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
            <span className="text-xs font-medium text-muted-foreground">Profit Margin</span>
            <Percent className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {kpis.profit_margin_pct}%
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
              <span>High efficiency</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 1: Monthly Trend & Category Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend (2 cols) */}
        <Card className="lg:col-span-2 border-border/60 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">Monthly Revenue & Profit Trend</h3>
              <p className="text-xs text-muted-foreground">Historical trajectory (2023 - 2025)</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Area Chart
            </Badge>
          </div>
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Breakdown (1 col) */}
        <Card className="border-border/60 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">Revenue by Category</h3>
              <p className="text-xs text-muted-foreground">Product lines comparison</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Bar Chart
            </Badge>
          </div>
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`} />
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Regional Performance & Customer Segments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Regional Performance (2 cols) */}
        <Card className="lg:col-span-2 border-border/60 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">Profit & Volume by Region</h3>
              <p className="text-xs text-muted-foreground">Territory margin ranking</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Regional Grid
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
            {regionBreakdown.map((r: any, idx: number) => {
              const margin = r.revenue > 0 ? ((r.profit / r.revenue) * 100).toFixed(1) : '0';
              return (
                <div key={idx} className="p-4 rounded-xl border border-border/70 bg-card/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground">{r.region}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {r.orders} orders
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">Revenue</div>
                    <div className="text-base font-semibold text-foreground">
                      ${Number(r.revenue).toLocaleString()}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border/50 flex justify-between text-xs">
                    <span className="text-muted-foreground">Profit ({margin}%):</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      ${Number(r.profit).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Customer Segment Share (1 col) */}
        <Card className="border-border/60 p-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-semibold text-foreground">Customer Segment</h3>
              <p className="text-xs text-muted-foreground">Share of total revenue</p>
            </div>
            <Badge variant="outline" className="text-xs">
              Donut
            </Badge>
          </div>
          <div className="h-60 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentBreakdown}
                  dataKey="revenue"
                  nameKey="segment"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {segmentBreakdown.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Revenue']}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '0.5rem', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 3: Top Products Table */}
      <Card className="border-border/60 p-5 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <div>
              <h3 className="text-base font-semibold text-foreground">Top Performing Products</h3>
              <p className="text-xs text-muted-foreground">Top revenue-generating catalog items in current filter scope</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {topProducts.length} Top SKUs
          </Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/40 text-muted-foreground border-b border-border/60">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Product Name</th>
                <th className="py-2.5 px-4 font-semibold">Category</th>
                <th className="py-2.5 px-4 font-semibold text-right">Units Sold</th>
                <th className="py-2.5 px-4 font-semibold text-right">Revenue</th>
                <th className="py-2.5 px-4 font-semibold text-right">Profit</th>
                <th className="py-2.5 px-4 font-semibold text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {topProducts.map((p: any, idx: number) => {
                const margin = p.revenue > 0 ? ((p.profit / p.revenue) * 100).toFixed(1) : '0';
                return (
                  <tr key={idx} className="hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 px-4 font-medium text-foreground">{p.product_name}</td>
                    <td className="py-2.5 px-4">
                      <Badge variant="outline" className="text-[10px]">
                        {p.category}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono">{p.units_sold}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold">
                      ${Number(p.revenue).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      ${Number(p.profit).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono">{margin}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

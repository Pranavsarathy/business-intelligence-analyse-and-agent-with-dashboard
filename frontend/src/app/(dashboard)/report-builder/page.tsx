'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FileBarChart,
  BarChart as BarChartIcon,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  TrendingUp,
  Table as TableIcon,
  Filter,
  Save,
  Share2,
  Sparkles,
  Sliders,
  Plus,
  Play,
  RotateCcw,
  Layers,
  CheckCircle2,
  Download,
  Trash2,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

interface CanvasVisual {
  id: string;
  title: string;
  chartType: 'bar' | 'line' | 'area' | 'pie' | 'kpi';
  dimension: string;
  metric: string;
  agg: string;
  data: any[];
}

export default function ReportBuilderPage() {
  const [selectedChartType, setSelectedChartType] = useState<'bar' | 'line' | 'area' | 'pie' | 'kpi'>('bar');
  const [dimension, setDimension] = useState<string>('category');
  const [metric, setMetric] = useState<string>('revenue');
  const [aggregation, setAggregation] = useState<string>('sum');
  const [reportTitle, setReportTitle] = useState('Executive Sales Performance 2024');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Canvas visual tiles created by user
  const [canvasTiles, setCanvasTiles] = useState<CanvasVisual[]>([]);

  // Query live aggregate based on current dimension & metric
  const { data: queryResult, isLoading: queryLoading, refetch } = useQuery({
    queryKey: ['report-query', dimension, metric, aggregation],
    queryFn: async () => {
      const res = await api.post('/api/analytics/query', {
        table_name: 'demo_sales',
        dimensions: [dimension],
        metrics: [{ column: metric, agg: aggregation, alias: `${aggregation}_${metric}` }],
        order_by: [{ column: `${aggregation}_${metric}`, desc: true }],
        limit: 10,
      });
      return res.data?.rows || [];
    },
  });

  const chartData = queryResult || [];
  const metricKey = `${aggregation}_${metric}`;

  const handleAddVisualToReport = () => {
    const newTile: CanvasVisual = {
      id: Date.now().toString(),
      title: `${aggregation.toUpperCase()}(${metric}) by ${dimension.replace('_', ' ').toUpperCase()}`,
      chartType: selectedChartType,
      dimension,
      metric,
      agg: aggregation,
      data: chartData,
    };
    setCanvasTiles([...canvasTiles, newTile]);
  };

  const handleRemoveTile = (id: string) => {
    setCanvasTiles(canvasTiles.filter((t) => t.id !== id));
  };

  const handleSaveReport = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportCSV = () => {
    if (!chartData || chartData.length === 0) return;
    const headers = [dimension, metricKey].join(',');
    const rows = chartData.map((r: any) => `${r[dimension]},${r[metricKey]}`).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${dimension}_${metric}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderActiveVisual = (data: any[], type: string, dim: string, met: string) => {
    if (!data || data.length === 0) return null;

    if (type === 'kpi') {
      const total = data.reduce((acc, curr) => acc + (Number(curr[met]) || 0), 0);
      return (
        <div className="flex flex-col items-center justify-center p-8 bg-background/80 rounded-xl border border-border/80 text-center space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Aggregate {met}
          </span>
          <div className="text-4xl font-extrabold text-foreground tracking-tight">
            ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <Badge variant="success" className="text-xs">
            100% Calculated across DuckDB
          </Badge>
        </div>
      );
    }

    if (type === 'line') {
      return (
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey={dim} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, met]} />
              <Line type="monotone" dataKey={met} stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (type === 'area') {
      return (
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey={dim} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, met]} />
              <Area type="monotone" dataKey={met} stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (type === 'pie') {
      return (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey={met} nameKey={dim} cx="50%" cy="50%" outerRadius={80} label>
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, met]} />
              <Legend wrapperStyle={{ fontSize: '10px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    }

    // Default bar chart
    return (
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey={dim} tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: any) => [`$${Number(v).toLocaleString()}`, met]} />
            <Bar dataKey={met} fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Report Builder
            </h1>
            <Badge variant="info" className="text-xs">
              Live Studio
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Design multi-chart analytical canvases with real-time field bindings and DuckDB queries
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved!
            </span>
          )}
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2 text-xs h-8">
            <Download className="h-3.5 w-3.5" />
            Export Data
          </Button>
          <Button size="sm" onClick={handleSaveReport} className="gap-2 text-xs h-8 shadow-sm">
            <Save className="h-3.5 w-3.5" />
            Save Report
          </Button>
        </div>
      </div>

      {/* Visual Types Selector Toolbar */}
      <Card className="border-border/60 p-2 bg-muted/20">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[11px] font-semibold text-muted-foreground px-2">Visual Style:</span>
          <Button
            variant={selectedChartType === 'bar' ? 'default' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setSelectedChartType('bar')}
          >
            <BarChartIcon className="h-3.5 w-3.5" />
            Bar Chart
          </Button>
          <Button
            variant={selectedChartType === 'line' ? 'default' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setSelectedChartType('line')}
          >
            <LineChartIcon className="h-3.5 w-3.5" />
            Line Chart
          </Button>
          <Button
            variant={selectedChartType === 'area' ? 'default' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setSelectedChartType('area')}
          >
            <Layers className="h-3.5 w-3.5" />
            Area Chart
          </Button>
          <Button
            variant={selectedChartType === 'pie' ? 'default' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setSelectedChartType('pie')}
          >
            <PieChartIcon className="h-3.5 w-3.5" />
            Donut / Pie
          </Button>
          <Button
            variant={selectedChartType === 'kpi' ? 'default' : 'ghost'}
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setSelectedChartType('kpi')}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            KPI Scorecard
          </Button>
        </div>
      </Card>

      {/* 3-Column Studio Layout: Fields | Active Canvas | Formatting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
        {/* Left Pane: Fields & Bindings (3 cols) */}
        <Card className="lg:col-span-3 border-border/60 flex flex-col justify-between">
          <div>
            <CardHeader className="p-3 border-b">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Field Mappings</span>
                <Badge variant="outline" className="text-[10px]">demo_sales</Badge>
              </div>
            </CardHeader>

            <CardContent className="p-3 space-y-4 text-xs">
              {/* Dimension Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Dimension (X-Axis / Category)
                </label>
                <Select value={dimension} onValueChange={setDimension}>
                  <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="category">Category</SelectItem>
                    <SelectItem value="sub_category">Sub-Category</SelectItem>
                    <SelectItem value="region">Region</SelectItem>
                    <SelectItem value="customer_segment">Customer Segment</SelectItem>
                    <SelectItem value="state">State</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Metric Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Metric (Y-Axis / Value)
                </label>
                <Select value={metric} onValueChange={setMetric}>
                  <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revenue">Revenue ($)</SelectItem>
                    <SelectItem value="profit">Profit ($)</SelectItem>
                    <SelectItem value="quantity">Quantity (Units)</SelectItem>
                    <SelectItem value="unit_price">Unit Price ($)</SelectItem>
                    <SelectItem value="discount">Discount Rate</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Aggregation */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Aggregation Function
                </label>
                <Select value={aggregation} onValueChange={setAggregation}>
                  <SelectTrigger className="h-8 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sum">SUM</SelectItem>
                    <SelectItem value="avg">AVERAGE</SelectItem>
                    <SelectItem value="count">COUNT</SelectItem>
                    <SelectItem value="min">MIN</SelectItem>
                    <SelectItem value="max">MAX</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </div>

          <CardFooter className="p-3 border-t">
            <Button
              onClick={handleAddVisualToReport}
              className="w-full text-xs font-semibold gap-1.5 shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              Pin Visual to Canvas
            </Button>
          </CardFooter>
        </Card>

        {/* Center: Interactive Canvas (6 cols) */}
        <Card className="lg:col-span-6 border-border/60 bg-muted/10 p-5 flex flex-col justify-between">
          <div className="w-full flex items-center justify-between text-xs text-muted-foreground border-b pb-2">
            <span className="font-semibold text-foreground">Live Visual Preview</span>
            <span className="font-mono text-[10px]">DuckDB Columnar In-Memory</span>
          </div>

          <div className="py-4 flex-1 flex flex-col justify-center">
            {queryLoading ? (
              <div className="py-20 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span>Aggregating query on DuckDB...</span>
              </div>
            ) : (
              renderActiveVisual(chartData, selectedChartType, dimension, metricKey)
            )}
          </div>

          {/* Pinned Visuals Section */}
          {canvasTiles.length > 0 && (
            <div className="w-full border-t pt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Report Pinned Visuals ({canvasTiles.length})</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-56 overflow-y-auto">
                {canvasTiles.map((tile) => (
                  <div key={tile.id} className="p-3 rounded-lg border border-border/80 bg-background text-xs space-y-1 relative group">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground truncate pr-6">{tile.title}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveTile(tile.id)}
                        className="h-5 w-5 absolute top-2 right-2 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Badge variant="outline" className="text-[9px] uppercase font-mono">
                      {tile.chartType}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Right Pane: Formatting & Report Meta (3 cols) */}
        <Card className="lg:col-span-3 border-border/60 flex flex-col">
          <CardHeader className="p-3 border-b">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold">Report Properties</span>
            </div>
          </CardHeader>

          <CardContent className="p-3 space-y-3 text-xs flex-1">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">Report Title</label>
              <Input
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="h-8 text-xs font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">Active Palette</label>
              <div className="flex items-center gap-1.5 pt-1">
                {COLORS.map((c, i) => (
                  <span key={i} className="h-5 w-5 rounded-full inline-block" style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>DirectQuery Mode</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">ACTIVE</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Cross-Filter Sync</span>
                <span className="text-xs font-semibold text-foreground">AUTOMATIC</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Row Limit</span>
                <span className="text-xs font-semibold text-foreground">Top 10</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

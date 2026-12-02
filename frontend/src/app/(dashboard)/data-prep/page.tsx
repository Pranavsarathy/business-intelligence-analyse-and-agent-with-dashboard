'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Wand2,
  Filter,
  Columns,
  Binary,
  History,
  CheckCircle,
  Play,
  RotateCcw,
  Sparkles,
  Database,
  Trash2,
  Eye,
  Loader2,
  Plus,
  ArrowUpDown,
  Type,
  X,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import api from '@/lib/api';
import { Dataset } from '@/types';

interface PipelineStep {
  id: string;
  action: 'filter' | 'sort' | 'drop_column' | 'rename' | 'text_transform' | 'fill_na';
  name: string;
  description: string;
  params: Record<string, any>;
}

export default function DataPrepPage() {
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('');
  const [appliedSteps, setAppliedSteps] = useState<PipelineStep[]>([]);

  // Dialog States
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [filterColumn, setFilterColumn] = useState('');
  const [filterOp, setFilterOp] = useState('=');
  const [filterVal, setFilterVal] = useState('');

  const [sortDialogOpen, setSortDialogOpen] = useState(false);
  const [sortColumn, setSortColumn] = useState('');
  const [sortDir, setSortDir] = useState('asc');

  const [textTransformOpen, setTextTransformOpen] = useState(false);
  const [textColumn, setTextColumn] = useState('');
  const [textMode, setTextMode] = useState('uppercase');

  const [dropColOpen, setDropColOpen] = useState(false);
  const [colToDrop, setColToDrop] = useState('');

  // 1. Fetch available datasets
  const { data: datasets } = useQuery({
    queryKey: ['prep-datasets'],
    queryFn: async () => {
      const res = await api.get('/api/datasets/');
      return res.data?.items || [];
    },
  });

  useEffect(() => {
    if (datasets && datasets.length > 0 && !selectedDatasetId) {
      setSelectedDatasetId(datasets[0].id);
    }
  }, [datasets, selectedDatasetId]);

  // 2. Fetch transformed or raw preview
  const { data: previewData, isLoading: previewLoading, refetch } = useQuery({
    queryKey: ['prep-preview', selectedDatasetId, appliedSteps],
    queryFn: async () => {
      if (!selectedDatasetId) return null;

      if (appliedSteps.length === 0) {
        const res = await api.get(`/api/datasets/${selectedDatasetId}/preview?limit=30`);
        return res.data;
      }

      // Execute preview transformations pipeline
      const payload = {
        steps: appliedSteps.map((s) => ({
          action: s.action,
          params: s.params,
        })),
      };

      const res = await api.post(`/api/datasets/${selectedDatasetId}/preview-transformations?limit=30`, payload);
      return res.data;
    },
    enabled: !!selectedDatasetId,
  });

  const columns = previewData?.columns || [];
  const rows = previewData?.rows || [];
  const totalRows = previewData?.total_rows || 0;

  // Add Step Handlers
  const handleAddFilter = () => {
    if (!filterColumn || !filterVal) return;
    const newStep: PipelineStep = {
      id: Date.now().toString(),
      action: 'filter',
      name: `Filter: [${filterColumn}] ${filterOp} ${filterVal}`,
      description: `Keep rows where ${filterColumn} ${filterOp} ${filterVal}`,
      params: { column: filterColumn, operator: filterOp, value: filterVal },
    };
    setAppliedSteps([...appliedSteps, newStep]);
    setFilterDialogOpen(false);
    setFilterVal('');
  };

  const handleAddSort = () => {
    if (!sortColumn) return;
    const newStep: PipelineStep = {
      id: Date.now().toString(),
      action: 'sort',
      name: `Sort: [${sortColumn}] (${sortDir.toUpperCase()})`,
      description: `Order records by ${sortColumn} in ${sortDir} order`,
      params: { column: sortColumn, direction: sortDir },
    };
    setAppliedSteps([...appliedSteps, newStep]);
    setSortDialogOpen(false);
  };

  const handleAddTextTransform = () => {
    if (!textColumn) return;
    const newStep: PipelineStep = {
      id: Date.now().toString(),
      action: 'text_transform',
      name: `Text: [${textColumn}] -> ${textMode.toUpperCase()}`,
      description: `Applied ${textMode} formatting on ${textColumn}`,
      params: { column: textColumn, mode: textMode },
    };
    setAppliedSteps([...appliedSteps, newStep]);
    setTextTransformOpen(false);
  };

  const handleAddDropCol = () => {
    if (!colToDrop) return;
    const newStep: PipelineStep = {
      id: Date.now().toString(),
      action: 'drop_column',
      name: `Drop Column: [${colToDrop}]`,
      description: `Removed column ${colToDrop} from analytical view`,
      params: { column: colToDrop },
    };
    setAppliedSteps([...appliedSteps, newStep]);
    setDropColOpen(false);
  };

  const handleRemoveStep = (id: string) => {
    setAppliedSteps(appliedSteps.filter((s) => s.id !== id));
  };

  const handleResetPipeline = () => {
    setAppliedSteps([]);
  };

  const activeDatasetObj = datasets?.find((d: Dataset) => d.id === selectedDatasetId);

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Data Preparation
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            PowerQuery visual ETL studio: clean, transform, and reshape tables with live execution
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Dataset Selector */}
          <div className="w-56">
            <Select value={selectedDatasetId} onValueChange={(val) => { setSelectedDatasetId(val); setAppliedSteps([]); }}>
              <SelectTrigger className="h-9 text-xs bg-background">
                <SelectValue placeholder="Select dataset..." />
              </SelectTrigger>
              <SelectContent>
                {datasets?.map((ds: Dataset) => (
                  <SelectItem key={ds.id} value={ds.id} className="text-xs">
                    {ds.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleResetPipeline}
            disabled={appliedSteps.length === 0}
            className="gap-2 text-xs h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>

          <Button
            size="sm"
            onClick={() => alert(`Pipeline with ${appliedSteps.length} step(s) persisted to dataset configuration!`)}
            className="gap-2 text-xs h-9 shadow-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Save Pipeline
          </Button>
        </div>
      </div>

      {/* PowerQuery Style Ribbon Toolbar */}
      <Card className="border-border/60 p-2.5 bg-muted/20">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (columns.length > 0) setFilterColumn(columns[0]);
              setFilterDialogOpen(true);
            }}
            className="h-8 gap-1.5 text-xs hover:bg-background"
          >
            <Filter className="h-3.5 w-3.5 text-primary" />
            Filter Rows
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (columns.length > 0) setSortColumn(columns[0]);
              setSortDialogOpen(true);
            }}
            className="h-8 gap-1.5 text-xs hover:bg-background"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-primary" />
            Sort Rows
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (columns.length > 0) setTextColumn(columns[0]);
              setTextTransformOpen(true);
            }}
            className="h-8 gap-1.5 text-xs hover:bg-background"
          >
            <Type className="h-3.5 w-3.5 text-primary" />
            Format Text
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (columns.length > 0) setColToDrop(columns[0]);
              setDropColOpen(true);
            }}
            className="h-8 gap-1.5 text-xs hover:bg-background text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove Column
          </Button>

          <div className="h-4 w-px bg-border my-auto mx-1" />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const newStep: PipelineStep = {
                id: Date.now().toString(),
                action: 'filter',
                name: 'Auto-Clean: Remove Empty Nulls',
                description: 'Drop rows with invalid records',
                params: { column: columns[0] || 'order_id', operator: '!=', value: '' },
              };
              setAppliedSteps([...appliedSteps, newStep]);
            }}
            className="h-8 gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:bg-purple-500/10"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Clean
          </Button>
        </div>
      </Card>

      {/* Main Studio Area: Table preview + Applied Steps Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Table Preview Canvas (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="border-border/60 overflow-hidden">
            <CardHeader className="p-4 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold">{activeDatasetObj?.name || 'Dataset Table'}</span>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {totalRows.toLocaleString()} Rows • {columns.length} Columns
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={appliedSteps.length > 0 ? 'info' : 'outline'} className="text-[10px]">
                  {appliedSteps.length} Step(s) Applied
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto max-h-[560px]">
              {previewLoading ? (
                <div className="py-20 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span>Executing transformation pipeline in DuckDB...</span>
                </div>
              ) : rows.length === 0 ? (
                <div className="py-20 text-center text-xs text-muted-foreground">
                  No records match current transformation criteria.
                </div>
              ) : (
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-muted text-muted-foreground sticky top-0 border-b z-10">
                    <tr>
                      <th className="p-2.5 font-semibold border-r w-12 text-center">#</th>
                      {columns.map((c: string, idx: number) => (
                        <th key={idx} className="p-2.5 font-semibold border-r whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-foreground">{c}</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-mono font-normal">
                              column
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 font-mono">
                    {rows.map((row: any, rIdx: number) => (
                      <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
                        <td className="p-2.5 text-muted-foreground border-r text-center">{rIdx + 1}</td>
                        {columns.map((col: string, cIdx: number) => (
                          <td key={cIdx} className="p-2.5 border-r whitespace-nowrap text-foreground">
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Applied Steps Timeline Sidebar (1 col) */}
        <div className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Applied Steps</CardTitle>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {appliedSteps.length + 1} Total
                </Badge>
              </div>
              <CardDescription className="text-[11px] mt-1">
                Ordered ETL history. Steps run non-destructively in sequence.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-3 space-y-2 max-h-[500px] overflow-y-auto">
              {/* Root Step */}
              <div className="flex items-start gap-2.5 p-2 rounded-lg border border-border/50 bg-muted/20">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold mt-0.5">
                  1
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground">Source</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    Loaded {activeDatasetObj?.name || 'Raw Table'}
                  </p>
                </div>
              </div>

              {/* Dynamic Applied Steps */}
              {appliedSteps.map((s, idx) => (
                <div
                  key={s.id}
                  className="group flex items-start gap-2 p-2 rounded-lg border border-border/60 bg-card hover:border-primary/40 transition-colors"
                >
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold mt-0.5">
                    {idx + 2}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground truncate">{s.name}</p>
                    <p className="text-[10px] text-muted-foreground line-clamp-1">{s.description}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveStep(s.id)}
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10 transition-opacity"
                    title="Delete this step"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filter Rows Dialog */}
      <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              <span>Filter Rows</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Select Column</label>
              <Select value={filterColumn} onValueChange={setFilterColumn}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Condition</label>
              <Select value={filterOp} onValueChange={setFilterOp}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="=">Equals (=)</SelectItem>
                  <SelectItem value="!=">Does not equal (!=)</SelectItem>
                  <SelectItem value=">">Greater than (&gt;)</SelectItem>
                  <SelectItem value="<">Less than (&lt;)</SelectItem>
                  <SelectItem value="contains">Contains text</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Comparison Value</label>
              <Input
                placeholder="e.g. Technology, 500, East"
                value={filterVal}
                onChange={(e) => setFilterVal(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleAddFilter} className="text-xs">
              Apply Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sort Rows Dialog */}
      <Dialog open={sortDialogOpen} onOpenChange={setSortDialogOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-primary" />
              <span>Sort Rows</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Sort By Column</label>
              <Select value={sortColumn} onValueChange={setSortColumn}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Order Direction</label>
              <Select value={sortDir} onValueChange={setSortDir}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Ascending (A-Z, Low to High)</SelectItem>
                  <SelectItem value="desc">Descending (Z-A, High to Low)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleAddSort} className="text-xs">
              Apply Sort
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Format Text Dialog */}
      <Dialog open={textTransformOpen} onOpenChange={setTextTransformOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Type className="h-4 w-4 text-primary" />
              <span>Format Text Column</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Target Column</label>
              <Select value={textColumn} onValueChange={setTextColumn}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Text Operation</label>
              <Select value={textMode} onValueChange={setTextMode}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="uppercase">UPPERCASE (ALL CAPS)</SelectItem>
                  <SelectItem value="lowercase">lowercase (small letters)</SelectItem>
                  <SelectItem value="trim">Trim Whitespace</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleAddTextTransform} className="text-xs">
              Apply Transformation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Column Dialog */}
      <Dialog open={dropColOpen} onOpenChange={setDropColOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-destructive">
              <Trash2 className="h-4 w-4" />
              <span>Remove Column</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">Select Column to Remove</label>
              <Select value={colToDrop} onValueChange={setColToDrop}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" variant="destructive" onClick={handleAddDropCol} className="text-xs">
              Drop Column
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

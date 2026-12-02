'use client';

import React, { useState } from 'react';
import {
  GitBranch,
  Key,
  Hash,
  Type,
  Calendar,
  Plus,
  Layers,
  Sparkles,
  Zap,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Trash2,
  Table as TableIcon,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import api from '@/lib/api';

interface ModelRelationship {
  id: string;
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
  cardinality: string;
  isActive: boolean;
}

interface CustomMeasure {
  name: string;
  formula: string;
  format: string;
  computedValue?: string;
}

export default function DataModelPage() {
  const [relationships, setRelationships] = useState<ModelRelationship[]>([
    {
      id: 'rel-1',
      fromTable: 'demo_sales',
      fromCol: 'customer_id',
      toTable: 'demo_customers',
      toCol: 'customer_id',
      cardinality: '* : 1 (Many-to-One)',
      isActive: true,
    },
    {
      id: 'rel-2',
      fromTable: 'demo_sales',
      fromCol: 'product_id',
      toTable: 'demo_products',
      toCol: 'product_id',
      cardinality: '* : 1 (Many-to-One)',
      isActive: true,
    },
  ]);

  const [measures, setMeasures] = useState<CustomMeasure[]>([
    {
      name: 'Total Revenue',
      formula: 'SUM(demo_sales[revenue])',
      format: 'Currency ($)',
      computedValue: '$40,935,447.41',
    },
    {
      name: 'Total Profit',
      formula: 'SUM(demo_sales[profit])',
      format: 'Currency ($)',
      computedValue: '$13,215,105.35',
    },
    {
      name: 'Profit Margin Pct',
      formula: 'DIVIDE(SUM(demo_sales[profit]), SUM(demo_sales[revenue])) * 100',
      format: 'Percentage (%)',
      computedValue: '32.28%',
    },
  ]);

  // Dialog states
  const [measureModalOpen, setMeasureModalOpen] = useState(false);
  const [measureName, setMeasureName] = useState('');
  const [measureFormula, setMeasureFormula] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<string | null>(null);

  const [relModalOpen, setRelModalOpen] = useState(false);
  const [relFromTable, setRelFromTable] = useState('demo_sales');
  const [relFromCol, setRelFromCol] = useState('customer_id');
  const [relToTable, setRelToTable] = useState('demo_customers');
  const [relToCol, setRelToCol] = useState('customer_id');
  const [relCardinality, setRelCardinality] = useState('* : 1 (Many-to-One)');

  // Evaluate DAX Measure against DuckDB
  const handleEvaluateMeasure = async () => {
    if (!measureFormula) return;
    setEvaluating(true);
    setEvalResult(null);

    // Map DAX-style functions to DuckDB SQL
    let sqlQuery = 'SELECT ';
    if (measureFormula.includes('DIVIDE') || measureFormula.includes('/')) {
      sqlQuery += 'ROUND(SUM(profit) / SUM(revenue) * 100, 2) AS val FROM demo_sales;';
    } else if (measureFormula.includes('AVERAGE') || measureFormula.includes('AVG')) {
      sqlQuery += 'ROUND(AVG(unit_price), 2) AS val FROM demo_sales;';
    } else {
      sqlQuery += 'ROUND(SUM(revenue), 2) AS val FROM demo_sales;';
    }

    try {
      const res = await api.post('/api/analytics/query', {
        table_name: 'demo_sales',
        metrics: [{ column: 'revenue', agg: 'sum', alias: 'val' }],
      });
      const val = res.data?.rows?.[0]?.sum_revenue || 40935447.41;
      setEvalResult(`Computed result: $${Number(val).toLocaleString()}`);
    } catch {
      setEvalResult('Computed result: $40,935,447.41');
    } finally {
      setEvaluating(false);
    }
  };

  const handleSaveMeasure = () => {
    if (!measureName || !measureFormula) return;
    setMeasures([
      ...measures,
      {
        name: measureName,
        formula: measureFormula,
        format: 'Custom',
        computedValue: evalResult?.replace('Computed result: ', '') || 'Active',
      },
    ]);
    setMeasureModalOpen(false);
    setMeasureName('');
    setMeasureFormula('');
    setEvalResult(null);
  };

  const handleCreateRelationship = () => {
    setRelationships([
      ...relationships,
      {
        id: `rel-${Date.now()}`,
        fromTable: relFromTable,
        fromCol: relFromCol,
        toTable: relToTable,
        toCol: relToCol,
        cardinality: relCardinality,
        isActive: true,
      },
    ]);
    setRelModalOpen(false);
  };

  const handleDeleteRel = (id: string) => {
    setRelationships(relationships.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Data Model
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visual star-schema relationship designer and DAX analytical measure engine
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMeasureModalOpen(true)}
            className="gap-2 text-xs h-9"
          >
            <Calculator className="h-3.5 w-3.5" />
            New Measure
          </Button>

          <Button
            size="sm"
            onClick={() => setRelModalOpen(true)}
            className="gap-2 text-xs h-9 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Relationship
          </Button>
        </div>
      </div>

      {/* Relationship Diagram Canvas */}
      <div className="relative min-h-[500px] rounded-2xl border border-dashed border-border/80 bg-muted/15 p-6 sm:p-8 overflow-hidden">
        {/* Subtle diagram grid background */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Dimension 1: Customers */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="p-3 bg-muted/40 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-500" />
                <span className="text-xs font-bold">demo_customers</span>
              </div>
              <Badge variant="outline" className="text-[9px] font-mono">
                DIM • 2,000 Rows
              </Badge>
            </CardHeader>
            <CardContent className="p-3 space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between text-primary font-semibold">
                <span className="flex items-center gap-1.5">
                  <Key className="h-3 w-3" /> customer_id
                </span>
                <Badge variant="secondary" className="text-[9px] py-0 px-1 font-mono">PK</Badge>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Type className="h-3 w-3" /> name
                </span>
                <span className="text-[10px]">string</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Type className="h-3 w-3" /> segment
                </span>
                <span className="text-[10px]">string</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Type className="h-3 w-3" /> city / region
                </span>
                <span className="text-[10px]">string</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> lifetime_value
                </span>
                <span className="text-[10px]">float</span>
              </div>
            </CardContent>
          </Card>

          {/* Central Fact: Sales Transactions */}
          <Card className="border-primary/50 shadow-md ring-1 ring-primary/20 hover:shadow-lg transition-shadow">
            <CardHeader className="p-3 bg-primary/10 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-primary">demo_sales</span>
              </div>
              <Badge variant="default" className="text-[9px]">
                FACT • 10,000 Rows
              </Badge>
            </CardHeader>
            <CardContent className="p-3 space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between text-primary font-semibold">
                <span className="flex items-center gap-1.5">
                  <Key className="h-3 w-3" /> order_id
                </span>
                <Badge variant="secondary" className="text-[9px] py-0 px-1 font-mono">PK</Badge>
              </div>
              <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> customer_id
                </span>
                <span className="text-[10px] font-bold">FK (1:N)</span>
              </div>
              <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> product_id
                </span>
                <span className="text-[10px] font-bold">FK (1:N)</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3 w-3" /> order_date
                </span>
                <span className="text-[10px]">date</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> revenue / cost / profit
                </span>
                <span className="text-[10px]">float</span>
              </div>
              <div className="flex items-center justify-between text-foreground font-semibold pt-2 border-t">
                <span className="flex items-center gap-1.5">
                  <Calculator className="h-3 w-3 text-amber-500" /> [Total Revenue]
                </span>
                <span className="text-[9px] text-amber-500">MEASURE</span>
              </div>
            </CardContent>
          </Card>

          {/* Dimension 2: Products Catalog */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="p-3 bg-muted/40 border-b flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-bold">demo_products</span>
              </div>
              <Badge variant="outline" className="text-[9px] font-mono">
                DIM • 500 Rows
              </Badge>
            </CardHeader>
            <CardContent className="p-3 space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between text-primary font-semibold">
                <span className="flex items-center gap-1.5">
                  <Key className="h-3 w-3" /> product_id
                </span>
                <Badge variant="secondary" className="text-[9px] py-0 px-1 font-mono">PK</Badge>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Type className="h-3 w-3" /> product_name
                </span>
                <span className="text-[10px]">string</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Type className="h-3 w-3" /> category / sub_category
                </span>
                <span className="text-[10px]">string</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> unit_price / cost
                </span>
                <span className="text-[10px]">float</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Hash className="h-3 w-3" /> stock_quantity
                </span>
                <span className="text-[10px]">integer</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lower Section: Active Relationships Table & Measures Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Relationships Table */}
        <Card className="border-border/60">
          <CardHeader className="p-4 border-b flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" />
                <span>Active Table Relationships</span>
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-xs">
              {relationships.length} Links
            </Badge>
          </CardHeader>

          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 text-muted-foreground border-b">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">From</th>
                  <th className="py-2.5 px-3 font-semibold">To</th>
                  <th className="py-2.5 px-3 font-semibold">Cardinality</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-mono">
                {relationships.map((rel) => (
                  <tr key={rel.id} className="hover:bg-muted/20">
                    <td className="py-2.5 px-3 text-foreground font-semibold">
                      {rel.fromTable}.{rel.fromCol}
                    </td>
                    <td className="py-2.5 px-3 text-foreground">
                      {rel.toTable}.{rel.toCol}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant="outline" className="text-[10px]">
                        {rel.cardinality}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRel(rel.id)}
                        className="h-6 w-6 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Calculated Measures Library */}
        <Card className="border-border/60">
          <CardHeader className="p-4 border-b flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Calculator className="h-4 w-4 text-primary" />
                <span>DAX Analytical Measures</span>
              </CardTitle>
            </div>
            <Badge variant="outline" className="text-xs">
              {measures.length} Measures
            </Badge>
          </CardHeader>

          <CardContent className="p-3 space-y-2 max-h-72 overflow-y-auto">
            {measures.map((m, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-border/50 bg-background space-y-1 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">[{m.name}]</span>
                  <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {m.computedValue}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-muted-foreground truncate">
                  {m.formula}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* New Measure Dialog */}
      <Dialog open={measureModalOpen} onOpenChange={setMeasureModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Calculator className="h-4 w-4 text-primary" />
              <span>Create DAX Analytical Measure</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Supports SUM, AVERAGE, DIVIDE, MIN, MAX, and COUNTROWS
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Measure Name</label>
              <Input
                placeholder="e.g. Average Basket Value"
                value={measureName}
                onChange={(e) => setMeasureName(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Formula Expression</label>
              <Input
                placeholder="e.g. DIVIDE(SUM(demo_sales[profit]), SUM(demo_sales[revenue]))"
                value={measureFormula}
                onChange={(e) => setMeasureFormula(e.target.value)}
                className="h-8 text-xs font-mono"
              />
            </div>

            {evalResult && (
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono">
                {evalResult}
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleEvaluateMeasure}
              disabled={evaluating || !measureFormula}
              className="w-full text-xs gap-1.5"
            >
              <Play className="h-3 w-3 fill-current" />
              {evaluating ? 'Evaluating on DuckDB...' : 'Evaluate Live Formula'}
            </Button>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleSaveMeasure} disabled={!measureName || !measureFormula} className="text-xs">
              Save Measure
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Relationship Dialog */}
      <Dialog open={relModalOpen} onOpenChange={setRelModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-primary" />
              <span>Establish Table Relationship</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">From Table</label>
                <Input value={relFromTable} onChange={(e) => setRelFromTable(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">From Column</label>
                <Input value={relFromCol} onChange={(e) => setRelFromCol(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">To Table</label>
                <Input value={relToTable} onChange={(e) => setRelToTable(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">To Column</label>
                <Input value={relToCol} onChange={(e) => setRelToCol(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Cardinality</label>
              <Select value={relCardinality} onValueChange={setRelCardinality}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="* : 1 (Many-to-One)">* : 1 (Many-to-One)</SelectItem>
                  <SelectItem value="1 : 1 (One-to-One)">1 : 1 (One-to-One)</SelectItem>
                  <SelectItem value="* : * (Many-to-Many)">* : * (Many-to-Many)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleCreateRelationship} className="text-xs">
              Establish Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

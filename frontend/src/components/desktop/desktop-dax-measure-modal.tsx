'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDesktopStore } from '@/stores/desktop-store';
import { Calculator, CheckCircle2, Code2, Sparkles } from 'lucide-react';

export function DesktopDaxMeasureModal() {
  const { daxMeasureModalOpen, setDaxMeasureModalOpen, addCustomMeasure, selectedTable } = useDesktopStore();
  const [measureName, setMeasureName] = useState('Profit Margin %');
  const [formula, setFormula] = useState('DIVIDE(SUM(demo_sales[profit]), SUM(demo_sales[revenue])) * 100');
  const [targetTable, setTargetTable] = useState(selectedTable || 'demo_sales');

  const handleCreate = () => {
    if (!measureName.trim() || !formula.trim()) return;
    addCustomMeasure(measureName.trim(), formula.trim(), targetTable);
    setDaxMeasureModalOpen(false);
  };

  return (
    <Dialog open={daxMeasureModalOpen} onOpenChange={setDaxMeasureModalOpen}>
      <DialogContent className="max-w-lg bg-white dark:bg-[#201f1e] text-[#201f1e] dark:text-[#f3f2f1] border border-[#e1dfdd] dark:border-[#323130] p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Calculator className="h-5 w-5 text-amber-600" />
            <span>New DAX Measure</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
            Create a custom dynamic DAX calculation evaluated in-memory over DuckDB tables.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Measure Name</label>
            <Input
              value={measureName}
              onChange={(e) => setMeasureName(e.target.value)}
              placeholder="e.g. Total Margin %"
              className="h-8 text-xs font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Home Table</label>
            <select
              value={targetTable}
              onChange={(e) => setTargetTable(e.target.value)}
              className="w-full h-8 px-2 border rounded bg-white dark:bg-[#252423] text-xs font-mono border-[#e1dfdd] dark:border-[#323130]"
            >
              <option value="demo_sales">demo_sales</option>
              <option value="demo_customers">demo_customers</option>
              <option value="demo_products">demo_products</option>
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">DAX Expression</label>
              <span className="text-[10px] text-amber-600 font-mono">Syntax: DAX 2.0</span>
            </div>
            <div className="p-2.5 bg-[#1e1e1e] rounded font-mono text-[12px] text-[#9cdcfe] border border-[#333]">
              <textarea
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                rows={4}
                className="w-full bg-transparent outline-none resize-none leading-relaxed text-[#9cdcfe]"
                spellCheck={false}
              />
            </div>
          </div>

          <div className="p-2.5 bg-[#faf9f8] dark:bg-[#252423] border border-[#e1dfdd] dark:border-[#323130] rounded flex items-start gap-2 text-[11px] text-[#605e5c] dark:text-[#a19f9d]">
            <Sparkles className="h-4 w-4 text-[#107c41] shrink-0 mt-0.5" />
            <div>
              <strong>Quick Formula Suggestions:</strong>
              <div className="flex flex-wrap gap-1 mt-1">
                <button
                  type="button"
                  onClick={() => setFormula('SUM(demo_sales[revenue]) - SUM(demo_sales[cost])')}
                  className="px-1.5 py-0.5 bg-black/5 dark:bg-white/5 rounded hover:bg-black/10 font-mono text-[10px]"
                >
                  Net Margin
                </button>
                <button
                  type="button"
                  onClick={() => setFormula('CALCULATE(SUM(demo_sales[revenue]), demo_sales[category] = "Technology")')}
                  className="px-1.5 py-0.5 bg-black/5 dark:bg-white/5 rounded hover:bg-black/10 font-mono text-[10px]"
                >
                  Tech Sales Only
                </button>
                <button
                  type="button"
                  onClick={() => setFormula('AVERAGE(demo_sales[unit_price]) * (1 - AVERAGE(demo_sales[discount]))')}
                  className="px-1.5 py-0.5 bg-black/5 dark:bg-white/5 rounded hover:bg-black/10 font-mono text-[10px]"
                >
                  Effective Price
                </button>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => setDaxMeasureModalOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreate} className="bg-[#107c41] hover:bg-[#0e6b37] text-white">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
            Save Measure
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

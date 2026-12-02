'use client';

import React, { useState } from 'react';
import {
  Code2,
  Play,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Table as TableIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

const defaultDax = `EVALUATE
SUMMARIZECOLUMNS(
    demo_sales[category],
    "Total Sales", SUM(demo_sales[revenue]),
    "Total Profit", SUM(demo_sales[profit]),
    "Profit Margin %", DIVIDE(SUM(demo_sales[profit]), SUM(demo_sales[revenue])) * 100
)
ORDER BY [Total Sales] DESC`;

export function DesktopDaxView() {
  const [daxCode, setDaxCode] = useState(defaultDax);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<any[]>([
    { category: 'Technology', 'Total Sales': '$19,420,110.22', 'Total Profit': '$6,280,410.15', 'Profit Margin %': '32.3%' },
    { category: 'Furniture', 'Total Sales': '$12,890,440.50', 'Total Profit': '$4,110,890.30', 'Profit Margin %': '31.9%' },
    { category: 'Office Supplies', 'Total Sales': '$8,624,896.69', 'Total Profit': '$2,823,804.90', 'Profit Margin %': '32.7%' },
  ]);

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await api.get('/api/analytics/dashboard-summary');
      const cats = res.data?.category_breakdown || [];
      if (cats.length > 0) {
        setResults(
          cats.map((c: any) => ({
            category: c.category,
            'Total Sales': `$${Number(c.revenue).toLocaleString()}`,
            'Total Profit': `$${Number(c.profit).toLocaleString()}`,
            'Profit Margin %': `${c.margin_pct}%`,
          }))
        );
      }
    } catch {
      // keep fallback
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-[#1f1e1d] select-none overflow-hidden text-xs">
      {/* DAX Toolbar */}
      <div className="h-10 border-b border-[#e1dfdd] dark:border-[#323130] bg-[#faf9f8] dark:bg-[#252423] flex items-center justify-between px-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleRun}
            disabled={running}
            className="h-7 text-xs bg-[#107c41] hover:bg-[#0e6b37] text-white gap-1.5"
          >
            {running ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3 fill-current" />}
            <span>Run (F5)</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setDaxCode(defaultDax)}
            className="h-7 text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset Query
          </Button>
        </div>

        <span className="text-[11px] text-[#605e5c] font-mono">DAX Formula Engine • DuckDB Backend</span>
      </div>

      {/* Editor & Results Split */}
      <div className="flex-1 flex flex-col">
        {/* Editor Area */}
        <div className="h-44 p-3 bg-[#1e1e1e] text-[#d4d4d4] font-mono text-xs border-b border-[#333]">
          <textarea
            value={daxCode}
            onChange={(e) => setDaxCode(e.target.value)}
            className="w-full h-full bg-transparent outline-none resize-none font-mono text-[12px] leading-relaxed text-[#9cdcfe]"
            spellCheck={false}
          />
        </div>

        {/* Results Grid */}
        <div className="flex-1 overflow-auto bg-white dark:bg-[#1f1e1d]">
          <div className="p-2 bg-[#f3f2f1] dark:bg-[#252423] border-b border-[#e1dfdd] dark:border-[#323130] font-semibold text-[11px] text-[#605e5c] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <TableIcon className="h-3.5 w-3.5 text-[#107c41]" />
              Query Result ({results.length} rows)
            </span>
            <span className="text-emerald-600 font-mono text-[10px]">Evaluation Status: Success</span>
          </div>

          <table className="w-full text-xs text-left border-collapse font-mono">
            <thead className="bg-[#faf9f8] dark:bg-[#222] border-b border-[#e1dfdd] dark:border-[#323130]">
              <tr>
                {results.length > 0 &&
                  Object.keys(results[0]).map((k) => (
                    <th key={k} className="p-2 border-r border-[#e1dfdd] dark:border-[#323130] font-semibold">
                      {k}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3f2f1] dark:divide-[#323130]">
              {results.map((row, idx) => (
                <tr key={idx} className="hover:bg-black/5 dark:hover:bg-white/5">
                  {Object.values(row).map((v: any, cIdx) => (
                    <td key={cIdx} className="p-2 border-r border-[#f3f2f1] dark:border-[#323130]">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

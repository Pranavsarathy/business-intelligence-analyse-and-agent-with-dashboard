'use client';

import React, { useState } from 'react';
import {
  Table as TableIcon,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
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

export function DesktopEnterDataModal() {
  const { enterDataModalOpen, setEnterDataModalOpen, loadSampleDashboard, addCustomTable, setSelectedTable } = useDesktopStore();
  const [tableName, setTableName] = useState('CustomTable');
  const [columns, setColumns] = useState(['Region', 'Target_Revenue', 'Target_Margin']);
  const [rows, setRows] = useState([
    ['East', '12,500,000', '32.5%'],
    ['West', '14,000,000', '34.0%'],
    ['Central', '8,200,000', '30.1%'],
    ['South', '6,800,000', '29.4%'],
  ]);

  const handleAddRow = () => {
    setRows([...rows, new Array(columns.length).fill('')]);
  };

  const handleAddColumn = () => {
    const newColName = `Column${columns.length + 1}`;
    setColumns([...columns, newColName]);
    setRows(rows.map((r) => [...r, '']));
  };

  const handleCellChange = (rIdx: number, cIdx: number, val: string) => {
    const newRows = [...rows];
    newRows[rIdx][cIdx] = val;
    setRows(newRows);
  };

  const handleColNameChange = (cIdx: number, val: string) => {
    const newCols = [...columns];
    newCols[cIdx] = val;
    setColumns(newCols);
  };

  const handleLoad = () => {
    const fields = columns.map((colName) => {
      const isCurr = colName.toLowerCase().includes('revenue') || colName.toLowerCase().includes('margin') || colName.toLowerCase().includes('price') || colName.toLowerCase().includes('cost');
      return {
        name: colName,
        type: isCurr ? ('currency' as const) : ('text' as const),
        isMeasure: isCurr,
        defaultAgg: isCurr ? ('SUM' as const) : ('DISTINCT' as const),
        suggestedVisual: isCurr ? 'bar' : 'table',
      };
    });

    addCustomTable({
      name: tableName.trim() || 'CustomTable',
      rowCount: rows.length,
      fields,
    });
    setSelectedTable(tableName.trim() || 'CustomTable');
    setEnterDataModalOpen(false);
    loadSampleDashboard();
    alert(`Table "${tableName}" created with ${rows.length} rows and loaded into Data pane!`);
  };

  return (
    <Dialog open={enterDataModalOpen} onOpenChange={setEnterDataModalOpen}>
      <DialogContent className="max-w-2xl p-6 select-none">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-[#d83b01] text-white">
              <TableIcon className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-semibold">Create Table / Enter Data</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#605e5c]">
            Type or paste data to create a new manual table in your data model.
          </DialogDescription>
        </DialogHeader>

        {/* Editable Table Grid */}
        <div className="my-3 border border-[#e1dfdd] dark:border-[#323130] rounded overflow-hidden">
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f3f2f1] dark:bg-[#1f1e1d] sticky top-0 border-b border-[#e1dfdd] dark:border-[#323130]">
                <tr>
                  <th className="w-8 p-2 text-center text-[#8a8886]">#</th>
                  {columns.map((col, cIdx) => (
                    <th key={cIdx} className="p-1 border-r border-[#e1dfdd] dark:border-[#323130]">
                      <input
                        value={col}
                        onChange={(e) => handleColNameChange(cIdx, e.target.value)}
                        className="w-full bg-transparent font-semibold outline-none px-1.5 py-0.5 text-[#201f1e] dark:text-white"
                      />
                    </th>
                  ))}
                  <th className="w-10 p-1 text-center">
                    <button
                      onClick={handleAddColumn}
                      className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded text-[#107c41]"
                      title="Add column"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3f2f1] dark:divide-[#323130]">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-black/5 dark:hover:bg-white/5">
                    <td className="p-2 text-center text-[#8a8886] font-mono">{rIdx + 1}</td>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-1 border-r border-[#f3f2f1] dark:border-[#323130]">
                        <input
                          value={cell}
                          onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                          className="w-full bg-transparent outline-none px-1.5 py-0.5"
                        />
                      </td>
                    ))}
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <button
            onClick={handleAddRow}
            className="flex items-center gap-1 text-[#107c41] dark:text-emerald-400 font-semibold hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Row</span>
          </button>

          <div className="flex items-center gap-2">
            <label className="font-semibold text-[#605e5c]">Name:</label>
            <Input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="h-7 w-40 text-xs"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 mt-4">
          <Button variant="outline" size="sm" onClick={() => setEnterDataModalOpen(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={handleLoad} className="text-xs bg-[#107c41] hover:bg-[#0e6b37] text-white">
            Load
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

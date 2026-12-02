'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useDesktopStore } from '@/stores/desktop-store';
import { FileSpreadsheet, Clock, RotateCcw, Trash2, CheckCircle2 } from 'lucide-react';

export function DesktopRecoveredFilesModal() {
  const {
    recoveredFilesModalOpen,
    setRecoveredFilesModalOpen,
    loadSampleDashboard,
    setRecoveryBannerVisible,
  } = useDesktopStore();

  const handleRestore = () => {
    loadSampleDashboard();
    setRecoveryBannerVisible(false);
    setRecoveredFilesModalOpen(false);
  };

  const handleDismissAll = () => {
    setRecoveryBannerVisible(false);
    setRecoveredFilesModalOpen(false);
  };

  return (
    <Dialog open={recoveredFilesModalOpen} onOpenChange={setRecoveredFilesModalOpen}>
      <DialogContent className="max-w-md bg-white dark:bg-[#201f1e] text-[#201f1e] dark:text-[#f3f2f1] border border-[#e1dfdd] dark:border-[#323130] p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Clock className="h-5 w-5 text-amber-600" />
            <span>Document Recovery</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
            VisualIQ has recovered reports and sessions that were closed unexpectedly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 text-xs">
          <div className="p-3 border border-[#faeec0] dark:border-amber-800 bg-[#fffdf0] dark:bg-amber-950/40 rounded flex items-start justify-between">
            <div className="flex items-start gap-2.5">
              <FileSpreadsheet className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#201f1e] dark:text-amber-100">Executive_Sales_AutoSave.pbix</h4>
                <p className="text-[11px] text-[#605e5c] dark:text-amber-300">
                  Version created: Today at 5:18 PM • 8 visual cards • DuckDB Cache
                </p>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">
                  All 10,000 transactions verified intact
                </span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={handleDismissAll} className="text-xs">
            <Trash2 className="h-3 w-3 mr-1 text-[#605e5c]" />
            Discard All
          </Button>
          <Button size="sm" onClick={handleRestore} className="bg-[#107c41] hover:bg-[#0e6b37] text-white text-xs">
            <RotateCcw className="h-3 w-3 mr-1" />
            Restore AutoSave
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

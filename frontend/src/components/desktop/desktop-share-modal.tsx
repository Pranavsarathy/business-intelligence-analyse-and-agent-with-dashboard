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
import { Share2, Copy, Check, Users, Shield, Link } from 'lucide-react';

export function DesktopShareModal() {
  const { shareModalOpen, setShareModalOpen, sensitivity } = useDesktopStore();
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}` : 'http://localhost:3001';

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
      <DialogContent className="max-w-md bg-white dark:bg-[#201f1e] text-[#201f1e] dark:text-[#f3f2f1] border border-[#e1dfdd] dark:border-[#323130] p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Share2 className="h-5 w-5 text-[#107c41]" />
            <span>Share Report</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
            Generate an access link with full interactive filters and live DuckDB backend telemetry.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          <div className="space-y-1.5">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Shareable Link</label>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="h-8 text-xs font-mono bg-[#faf9f8] dark:bg-[#252423]"
              />
              <Button size="sm" onClick={handleCopy} className="h-8 px-3 bg-[#107c41] hover:bg-[#0e6b37] text-white">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>

          <div className="p-3 bg-[#f3f2f1] dark:bg-[#252423] rounded space-y-2 text-[11px] text-[#605e5c] dark:text-[#a19f9d]">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#107c41]" />
              <span>Sensitivity: <strong>{sensitivity}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span>Recipients can view visuals and interact with slicers.</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button size="sm" onClick={() => setShareModalOpen(false)} className="w-full bg-[#107c41] hover:bg-[#0e6b37] text-white">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

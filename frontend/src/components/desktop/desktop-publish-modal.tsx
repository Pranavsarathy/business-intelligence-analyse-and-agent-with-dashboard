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
import { UploadCloud, CheckCircle2, Loader2, Globe, Shield, ExternalLink } from 'lucide-react';

export function DesktopPublishModal() {
  const { publishModalOpen, setPublishModalOpen } = useDesktopStore();
  const [workspace, setWorkspace] = useState('My Workspace');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  const handlePublish = () => {
    setIsPublishing(true);
    setPublishedUrl(null);
    setTimeout(() => {
      setIsPublishing(false);
      setPublishedUrl('https://app.powerbi.com/groups/me/reports/visualiq-sales-analytics');
    }, 1500);
  };

  const handleClose = () => {
    setPublishModalOpen(false);
    setPublishedUrl(null);
    setIsPublishing(false);
  };

  return (
    <Dialog open={publishModalOpen} onOpenChange={setPublishModalOpen}>
      <DialogContent className="max-w-md bg-white dark:bg-[#201f1e] text-[#201f1e] dark:text-[#f3f2f1] border border-[#e1dfdd] dark:border-[#323130] p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <UploadCloud className="h-5 w-5 text-[#0078d4]" />
            <span>Publish to VisualIQ Power BI Service</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
            Publish your report, dataset schemas, and visualizations to cloud workspace for team collaboration.
          </DialogDescription>
        </DialogHeader>

        {!publishedUrl ? (
          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Select Destination Workspace</label>
              <div className="space-y-1">
                {['My Workspace', 'Executive Sales & Operations', 'Marketing Analytics Group'].map((ws) => (
                  <div
                    key={ws}
                    onClick={() => setWorkspace(ws)}
                    className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                      workspace === ws
                        ? 'border-[#0078d4] bg-[#f0f6fc] dark:bg-[#112233] font-semibold text-[#0078d4]'
                        : 'border-[#e1dfdd] dark:border-[#323130] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{ws}</span>
                    {workspace === ws && <CheckCircle2 className="h-4 w-4 text-[#0078d4]" />}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 bg-[#f3f2f1] dark:bg-[#252423] rounded text-[11px] text-[#605e5c] dark:text-[#a19f9d]">
              <Shield className="h-4 w-4 text-[#107c41] shrink-0" />
              <span>Sensitivity label & row-level security policies will be enforced automatically.</span>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h4 className="text-sm font-bold text-[#107c41]">Success! Report Published</h4>
            <p className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
              Your report is now live in <strong>{workspace}</strong>.
            </p>
            <div className="p-2.5 bg-[#f3f2f1] dark:bg-[#252423] rounded flex items-center justify-between text-xs font-mono">
              <span className="truncate max-w-[280px]">{publishedUrl}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(publishedUrl, '_blank')}
                className="h-6 px-2 text-[10px]"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open
              </Button>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {!publishedUrl ? (
            <>
              <Button variant="outline" size="sm" onClick={handleClose} disabled={isPublishing}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handlePublish}
                disabled={isPublishing}
                className="bg-[#107c41] hover:bg-[#0e6b37] text-white gap-1.5"
              >
                {isPublishing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-3.5 w-3.5" />
                    Select & Publish
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={handleClose} className="w-full bg-[#107c41] hover:bg-[#0e6b37] text-white">
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

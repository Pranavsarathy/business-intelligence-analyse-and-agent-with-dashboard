'use client';

import React, { useState } from 'react';
import {
  Database,
  CheckCircle2,
  Loader2,
  Server,
  Layers,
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

export function DesktopSqlModal() {
  const { sqlModalOpen, setSqlModalOpen, loadSampleDashboard } = useDesktopStore();
  const [server, setServer] = useState('localhost\\SQLEXPRESS');
  const [database, setDatabase] = useState('SuperstoreDB');
  const [mode, setMode] = useState<'import' | 'direct'>('import');
  const [connecting, setConnecting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleConnect = () => {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setSqlModalOpen(false);
        loadSampleDashboard();
      }, 1000);
    }, 1200);
  };

  return (
    <Dialog open={sqlModalOpen} onOpenChange={setSqlModalOpen}>
      <DialogContent className="max-w-md p-6 select-none">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-[#0078d4] text-white font-bold text-[9px]">
              SQL
            </div>
            <DialogTitle className="text-base font-semibold">SQL Server database</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#605e5c]">
            Connect to an on-premises or cloud Microsoft SQL Server instance.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Server</label>
            <Input
              value={server}
              onChange={(e) => setServer(e.target.value)}
              placeholder="e.g. localhost or server.database.windows.net"
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">Database (optional)</label>
            <Input
              value={database}
              onChange={(e) => setDatabase(e.target.value)}
              placeholder="e.g. SalesWarehouse"
              className="h-8 text-xs"
            />
          </div>

          {/* Data Connectivity Mode */}
          <div className="space-y-2 pt-1">
            <label className="font-semibold text-[#201f1e] dark:text-[#f3f2f1]">
              Data Connectivity mode
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="connectivity"
                  checked={mode === 'import'}
                  onChange={() => setMode('import')}
                  className="accent-[#107c41]"
                />
                <span>Import (DuckDB Columnar)</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="connectivity"
                  checked={mode === 'direct'}
                  onChange={() => setMode('direct')}
                  className="accent-[#107c41]"
                />
                <span>DirectQuery</span>
              </label>
            </div>
          </div>

          {success && (
            <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Connected! Discovered tables: demo_sales, demo_customers, demo_products.</span>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => setSqlModalOpen(false)} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={handleConnect} disabled={connecting} className="text-xs bg-[#107c41] hover:bg-[#0e6b37] text-white">
            {connecting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Connecting...
              </>
            ) : (
              'OK'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

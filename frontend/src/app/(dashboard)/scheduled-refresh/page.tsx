'use client';

import React, { useState } from 'react';
import {
  Clock,
  Play,
  Pause,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Database,
  Calendar,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

interface ScheduleJob {
  id: string;
  datasetName: string;
  frequency: string;
  nextRun: string;
  lastRun: string;
  duration: string;
  status: 'active' | 'paused';
}

const initialSchedules: ScheduleJob[] = [
  {
    id: 'sch-1',
    datasetName: 'Global Retail Sales (demo_sales)',
    frequency: 'Every 6 hours',
    nextRun: 'In 2 hours (14:00 UTC)',
    lastRun: 'Today, 08:00 UTC',
    duration: '4.2s',
    status: 'active',
  },
  {
    id: 'sch-2',
    datasetName: 'Customer 360 Profiles (demo_customers)',
    frequency: 'Daily at 01:00 UTC',
    nextRun: 'Tomorrow, 01:00 UTC',
    lastRun: 'Today, 01:00 UTC',
    duration: '1.8s',
    status: 'active',
  },
  {
    id: 'sch-3',
    datasetName: 'Products & Inventory Catalog (demo_products)',
    frequency: 'Hourly',
    nextRun: 'In 18 mins',
    lastRun: '42 mins ago',
    duration: '0.8s',
    status: 'active',
  },
];

export default function ScheduledRefreshPage() {
  const [jobs, setJobs] = useState<ScheduleJob[]>(initialSchedules);
  const [runningJobId, setRunningJobId] = useState<string | null>(null);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [datasetTarget, setDatasetTarget] = useState('Global Retail Sales (demo_sales)');
  const [frequency, setFrequency] = useState('Hourly');

  const handleRunNow = (id: string) => {
    setRunningJobId(id);
    setTimeout(() => {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id
            ? { ...j, lastRun: 'Just now (Success)', duration: '2.1s' }
            : j
        )
      );
      setRunningJobId(null);
    }, 1200);
  };

  const handleAddSchedule = () => {
    const newJob: ScheduleJob = {
      id: `sch-${Date.now()}`,
      datasetName: datasetTarget,
      frequency,
      nextRun: 'In 1 hour',
      lastRun: 'Never',
      duration: '--',
      status: 'active',
    };
    setJobs([...jobs, newJob]);
    setDialogOpen(false);
  };

  const handleDeleteJob = (id: string) => {
    setJobs(jobs.filter((j) => j.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Scheduled Refresh
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Automate ingestion frequencies, incremental sync, and background DuckDB cache warming
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-2 text-xs h-9 shadow-sm">
            <Plus className="h-3.5 w-3.5" />
            New Refresh Schedule
          </Button>
        </div>
      </div>

      {/* Schedules Table */}
      <Card className="border-border/60 overflow-hidden">
        <CardHeader className="p-4 border-b flex flex-row items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Active Background Sync Jobs</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {jobs.length} Active Jobs
          </Badge>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-muted/40 border-b">
              <tr>
                <th className="p-3.5 font-semibold">Dataset Target</th>
                <th className="p-3.5 font-semibold">Frequency</th>
                <th className="p-3.5 font-semibold">Next Scheduled Run</th>
                <th className="p-3.5 font-semibold">Last Execution</th>
                <th className="p-3.5 font-semibold">Duration</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {jobs.map((item) => (
                <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                  <td className="p-3.5 font-medium flex items-center gap-2 text-foreground">
                    <Database className="h-3.5 w-3.5 text-primary" />
                    {item.datasetName}
                  </td>
                  <td className="p-3.5 text-muted-foreground">{item.frequency}</td>
                  <td className="p-3.5 text-foreground font-mono">{item.nextRun}</td>
                  <td className="p-3.5 text-muted-foreground font-mono">{item.lastRun}</td>
                  <td className="p-3.5 text-muted-foreground font-mono">{item.duration}</td>
                  <td className="p-3.5">
                    <Badge variant="success" className="text-[10px] capitalize">
                      {item.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRunNow(item.id)}
                      disabled={runningJobId === item.id}
                      className="h-7 text-xs gap-1"
                    >
                      <RefreshCw className={`h-3 w-3 ${runningJobId === item.id ? 'animate-spin text-primary' : ''}`} />
                      {runningJobId === item.id ? 'Refreshing...' : 'Run Now'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteJob(item.id)}
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* New Schedule Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>Configure Refresh Schedule</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Automate scheduled pulls from primary source tables
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Dataset</label>
              <Select value={datasetTarget} onValueChange={setDatasetTarget}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Global Retail Sales (demo_sales)">Global Retail Sales</SelectItem>
                  <SelectItem value="Customer 360 Profiles (demo_customers)">Customer 360 Profiles</SelectItem>
                  <SelectItem value="Products & Inventory Catalog (demo_products)">Products Catalog</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Refresh Frequency</label>
              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hourly">Hourly</SelectItem>
                  <SelectItem value="Every 6 hours">Every 6 hours</SelectItem>
                  <SelectItem value="Daily at 00:00 UTC">Daily at midnight</SelectItem>
                  <SelectItem value="Weekly on Monday">Weekly on Monday</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleAddSchedule} className="text-xs">
              Save Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

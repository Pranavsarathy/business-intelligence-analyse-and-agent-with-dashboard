'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  FolderOpen,
  Users,
  HardDrive,
  Plus,
  Shield,
  Layers,
  FileBarChart,
  Database,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import api from '@/lib/api';

interface ProjectItem {
  id: string;
  name: string;
  description: string;
  datasetsCount: number;
  reportsCount: number;
  color: string;
}

const initialProjects: ProjectItem[] = [
  {
    id: 'proj-1',
    name: 'Global Retail Intelligence',
    description: 'Commercial transactions, product categories, SKU velocity, and regional margin trends.',
    datasetsCount: 3,
    reportsCount: 5,
    color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'proj-2',
    name: 'Customer 360 & Lifetime Value',
    description: 'Demographics, regional hubs, order frequency, and retention cohorts.',
    datasetsCount: 2,
    reportsCount: 3,
    color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'proj-3',
    name: 'Supply Chain & Inventory Management',
    description: 'Stock levels, supplier lead times, and unit cost margin tracking.',
    datasetsCount: 1,
    reportsCount: 2,
    color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
];

export default function WorkspacePage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  // Fetch live datasets count
  const { data: datasets } = useQuery({
    queryKey: ['workspace-datasets'],
    queryFn: async () => {
      const res = await api.get('/api/datasets/');
      return res.data?.items || [];
    },
  });

  const datasetCount = datasets?.length || 3;

  const handleCreateProject = () => {
    if (!projectName) return;
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      name: projectName,
      description: projectDesc || 'Analytical workspace project',
      datasetsCount: 1,
      reportsCount: 1,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    };
    setProjects([...projects, newProj]);
    setNewProjectOpen(false);
    setProjectName('');
    setProjectDesc('');
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Enterprise Workspace
            </h1>
            <Badge variant="success" className="text-xs">
              Tenant Active
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Collaborative repository for data sources, star schemas, measures, and published scorecards
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setNewProjectOpen(true)}
            className="gap-2 text-xs h-9 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/60 p-4">
          <div className="flex items-center justify-between text-muted-foreground text-xs mb-2">
            <span>Connected Datasets</span>
            <Database className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold">{datasetCount} Ready</div>
          <div className="w-full bg-muted rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-primary h-1.5 rounded-full w-[45%]" />
          </div>
        </Card>

        <Card className="border-border/60 p-4">
          <div className="flex items-center justify-between text-muted-foreground text-xs mb-2">
            <span>Collaborator Seats</span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold">8 Active Seats</div>
          <p className="text-[11px] text-muted-foreground mt-1">Role-Based Access Control</p>
        </Card>

        <Card className="border-border/60 p-4">
          <div className="flex items-center justify-between text-muted-foreground text-xs mb-2">
            <span>Analytical Engine</span>
            <Shield className="h-4 w-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold">DuckDB Parquet</div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">Zero-copy Columnar</p>
        </Card>
      </div>

      {/* Active Projects Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Workspace Projects</h2>
          <Badge variant="outline" className="text-xs">
            {projects.length} Projects
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <Card
              key={proj.id}
              className="border-border/60 p-5 hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${proj.color}`}>
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <Badge variant="outline" className="text-[10px]">Active</Badge>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{proj.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {proj.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Database className="h-3.5 w-3.5" /> {proj.datasetsCount} Datasets
                </span>
                <span className="flex items-center gap-1">
                  <FileBarChart className="h-3.5 w-3.5" /> {proj.reportsCount} Reports
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/dashboard-studio')}
                  className="h-7 text-xs text-primary p-0 hover:bg-transparent"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* New Project Dialog */}
      <Dialog open={newProjectOpen} onOpenChange={setNewProjectOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-primary" />
              <span>Create New Analytics Project</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Organize related reports, models, and dashboards
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Project Name</label>
              <Input
                placeholder="e.g. Omnichannel Marketing ROI"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Description</label>
              <Input
                placeholder="Brief summary of analytical goals"
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button size="sm" onClick={handleCreateProject} disabled={!projectName} className="text-xs">
              Create Project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Plus,
  Search,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  Trash2,
  Copy,
  Download,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface ReportItem {
  id: string;
  title: string;
  dataset: string;
  pagesCount: number;
  updatedAt: string;
  views: number;
  tags: string[];
}

const initialReports: ReportItem[] = [
  {
    id: 'rep-1',
    title: 'Executive Financial Summary',
    dataset: 'Global Retail Sales (demo_sales)',
    pagesCount: 4,
    updatedAt: '2 hours ago',
    views: 124,
    tags: ['Finance', 'Leadership'],
  },
  {
    id: 'rep-2',
    title: 'Q3 Regional Sales Performance',
    dataset: 'Global Retail Sales (demo_sales)',
    pagesCount: 2,
    updatedAt: 'Yesterday',
    views: 89,
    tags: ['Sales', 'Territories'],
  },
  {
    id: 'rep-3',
    title: 'Customer Churn & Retention Analysis',
    dataset: 'Customer 360 Profiles (demo_customers)',
    pagesCount: 3,
    updatedAt: '3 days ago',
    views: 45,
    tags: ['Retention', 'Cohorts'],
  },
  {
    id: 'rep-4',
    title: 'Product Catalog Velocity & Stock Margin',
    dataset: 'Products Catalog (demo_products)',
    pagesCount: 2,
    updatedAt: '5 days ago',
    views: 62,
    tags: ['Supply Chain', 'SKUs'],
  },
];

export default function ReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<ReportItem[]>(initialReports);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.dataset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDeleteReport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setReports(reports.filter((r) => r.id !== id));
  };

  const handleDuplicateReport = (r: ReportItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const copy: ReportItem = {
      ...r,
      id: `rep-${Date.now()}`,
      title: `${r.title} (Copy)`,
      updatedAt: 'Just now',
    };
    setReports([...reports, copy]);
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Reports
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View, duplicate, and author published multi-visual analytical reports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="gap-2 text-xs h-9 shadow-sm"
            onClick={() => router.push('/report-builder')}
          >
            <Plus className="h-3.5 w-3.5" />
            Create Report
          </Button>
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter reports by name, dataset, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <Badge variant="outline" className="text-xs self-start sm:self-auto font-mono">
          {filteredReports.length} Reports
        </Badge>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReports.map((report) => (
          <Card
            key={report.id}
            className="group hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <CardHeader className="p-5 pb-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="flex gap-1">
                  {report.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <CardTitle className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                {report.title}
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Source: <span className="font-mono text-[11px] text-foreground">{report.dataset}</span>
              </CardDescription>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/40">
                <span className="flex items-center gap-1">
                  <Layers className="h-3 w-3" />
                  {report.pagesCount} pages
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {report.updatedAt}
                </span>
              </div>
            </CardContent>

            <CardFooter className="p-5 pt-0 flex justify-between items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs font-semibold gap-1.5"
                onClick={() => router.push('/report-builder')}
              >
                <span>Open in Builder</span>
                <ExternalLink className="h-3 w-3" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => handleDuplicateReport(report, e)}
                title="Duplicate report"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => handleDeleteReport(report.id, e)}
                title="Delete report"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

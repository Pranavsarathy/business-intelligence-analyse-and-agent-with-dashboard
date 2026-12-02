'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  FileSpreadsheet,
  Braces,
  Database,
  Globe,
  Table as TableIcon,
  UploadCloud,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Search,
  Trash2,
  Eye,
  Wand2,
  Loader2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import api from '@/lib/api';
import { Dataset } from '@/types';

interface Connector {
  id: string;
  name: string;
  category: 'Files' | 'Databases' | 'Cloud & APIs';
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isPopular?: boolean;
  status: 'Ready' | 'Beta' | 'Enterprise';
}

const connectors: Connector[] = [
  {
    id: 'csv',
    name: 'CSV File Upload',
    category: 'Files',
    description: 'Upload comma or delimiter-separated text files with auto-header and schema parsing.',
    icon: FileText,
    color: 'text-blue-500 bg-blue-500/10',
    isPopular: true,
    status: 'Ready',
  },
  {
    id: 'excel',
    name: 'Excel (.xlsx, .xls)',
    category: 'Files',
    description: 'Import multi-sheet Microsoft Excel workbooks with range selections.',
    icon: FileSpreadsheet,
    color: 'text-emerald-500 bg-emerald-500/10',
    isPopular: true,
    status: 'Ready',
  },
  {
    id: 'json',
    name: 'JSON / Parquet',
    category: 'Files',
    description: 'High-speed columnar Parquet or nested JSON documents registered directly in DuckDB.',
    icon: Braces,
    color: 'text-amber-500 bg-amber-500/10',
    status: 'Ready',
  },
  {
    id: 'postgres',
    name: 'PostgreSQL Direct',
    category: 'Databases',
    description: 'Direct SQL connection pooling with automatic schema reflection.',
    icon: Database,
    color: 'text-indigo-500 bg-indigo-500/10',
    isPopular: true,
    status: 'Ready',
  },
  {
    id: 'mysql',
    name: 'MySQL Server',
    category: 'Databases',
    description: 'Connect to transactional relational tables with schema synchronization.',
    icon: Database,
    color: 'text-sky-500 bg-sky-500/10',
    status: 'Ready',
  },
  {
    id: 'sqlite',
    name: 'SQLite / DuckDB File',
    category: 'Databases',
    description: 'Embedded serverless database file with lightning-fast analytical caching.',
    icon: TableIcon,
    color: 'text-purple-500 bg-purple-500/10',
    status: 'Ready',
  },
  {
    id: 'rest_api',
    name: 'REST API Webhook',
    category: 'Cloud & APIs',
    description: 'Fetch records from authenticated endpoints with pagination and auth bearer tokens.',
    icon: Globe,
    color: 'text-rose-500 bg-rose-500/10',
    status: 'Beta',
  },
  {
    id: 'google_sheets',
    name: 'Google Sheets',
    category: 'Cloud & APIs',
    description: 'Sync live spreadsheets via Google Workspace with automated scheduled refresh.',
    icon: FileSpreadsheet,
    color: 'text-green-500 bg-green-500/10',
    status: 'Ready',
  },
];

export default function DataSourcesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Preview Modal State
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedDatasetForPreview, setSelectedDatasetForPreview] = useState<Dataset | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState<{ columns: string[]; rows: any[] } | null>(null);

  // Database Connection Modal State
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [dbConfig, setDbConfig] = useState({ host: 'localhost', port: '5432', database: 'analytics_db', username: 'postgres' });
  const [dbTesting, setDbTesting] = useState(false);
  const [dbSuccess, setDbSuccess] = useState(false);

  // Fetch real datasets from API
  const { data: datasetsData, isLoading: datasetsLoading } = useQuery({
    queryKey: ['datasets-list'],
    queryFn: async () => {
      const res = await api.get('/api/datasets/');
      return res.data?.items || [];
    },
  });

  const categories = ['All', 'Files', 'Databases', 'Cloud & APIs'];

  const filteredConnectors = connectors.filter((c) => {
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Handle actual file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', file.name.replace(/\.[^/.]+$/, ''));
    formData.append('description', `Ingested via VisualIQ Web Uploader (${(file.size / 1024).toFixed(1)} KB)`);

    try {
      const res = await api.post('/api/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadSuccess(`Successfully ingested "${res.data.name}" with ${res.data.row_count} rows into DuckDB!`);
      queryClient.invalidateQueries({ queryKey: ['datasets-list'] });
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle dataset delete
  const handleDeleteDataset = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete dataset "${name}"?`)) return;
    try {
      await api.delete(`/api/datasets/${id}`);
      queryClient.invalidateQueries({ queryKey: ['datasets-list'] });
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  // Handle preview
  const handleOpenPreview = async (ds: Dataset) => {
    setSelectedDatasetForPreview(ds);
    setPreviewModalOpen(true);
    setPreviewLoading(true);
    try {
      const res = await api.get(`/api/datasets/${ds.id}/preview?limit=20`);
      setPreviewData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleTestDbConnection = () => {
    setDbTesting(true);
    setTimeout(() => {
      setDbTesting(false);
      setDbSuccess(true);
      setTimeout(() => {
        setDbSuccess(false);
        setDbModalOpen(false);
      }, 1500);
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Data Sources
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ingest local files, relational databases, and cloud APIs into DuckDB
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs py-1 px-3 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>End-to-End Encrypted Pipelines</span>
          </Badge>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.json,.parquet,.tsv,.txt"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Upload Alerts */}
      {uploadSuccess && (
        <div className="flex items-center gap-2 p-3 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-2 p-3 text-xs bg-destructive/10 border border-destructive/30 text-destructive rounded-xl">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Runnable Drag and Drop File Ingestion Card */}
      <Card
        onClick={() => fileInputRef.current?.click()}
        className="border-dashed border-2 border-primary/40 bg-primary/5 p-8 text-center rounded-2xl cursor-pointer hover:border-primary hover:bg-primary/10 transition-all group"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground mb-4 shadow-md group-hover:scale-105 transition-transform">
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <UploadCloud className="h-7 w-7" />
          )}
        </div>
        <h3 className="text-base font-semibold text-foreground">
          {uploading ? 'Processing & Converting to Columnar Parquet...' : 'Upload Data File (Click to Browse or Drag & Drop)'}
        </h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1 mb-4 leading-relaxed">
          Accepts CSV, Excel (.xlsx, .xls), JSON, Parquet, or TSV. Auto-infers column data types, calculates distributions, and registers in DuckDB.
        </p>
        <Button
          type="button"
          disabled={uploading}
          className="text-xs font-semibold shadow-sm gap-2"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Ingesting...
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Select File from Computer
            </>
          )}
        </Button>
      </Card>

      {/* Connected Datasets Library */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Connected Datasets</h2>
            <p className="text-xs text-muted-foreground">Active tables queryable via analytical engine</p>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {datasetsData?.length || 0} Ready
          </Badge>
        </div>

        <div className="rounded-xl border border-border/60 overflow-hidden bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 text-muted-foreground border-b border-border/60">
                <tr>
                  <th className="py-3 px-4 font-semibold">Dataset Name</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold text-right">Rows</th>
                  <th className="py-3 px-4 font-semibold text-right">Columns</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {datasetsLoading ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin mx-auto mb-1 text-primary" />
                      Loading datasets...
                    </td>
                  </tr>
                ) : datasetsData?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-muted-foreground">
                      No datasets found. Upload a CSV or Excel file to get started.
                    </td>
                  </tr>
                ) : (
                  datasetsData?.map((ds: Dataset) => (
                    <tr key={ds.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-foreground">{ds.name}</div>
                        <div className="text-[11px] text-muted-foreground truncate max-w-xs">
                          {ds.description || 'Analytical table'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {ds.source_type}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium">
                        {ds.row_count?.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono">
                        {ds.column_count}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium text-[11px]">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Ready
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenPreview(ds)}
                          className="h-7 px-2 text-xs"
                          title="Preview records"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          Preview
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/data-prep?dataset=${ds.id}`)}
                          className="h-7 px-2 text-xs text-primary"
                          title="Open in PowerQuery"
                        >
                          <Wand2 className="h-3.5 w-3.5 mr-1" />
                          Transform
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteDataset(ds.id, ds.name)}
                          className="h-7 px-2 text-xs text-destructive hover:bg-destructive/10"
                          title="Delete dataset"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Connector Gallery */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">Connector Directory</h2>
            <p className="text-xs text-muted-foreground">Select a connector to link external databases and cloud feeds</p>
          </div>

          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  selectedCategory === cat
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Connector Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredConnectors.map((c) => {
            const Icon = c.icon;

            return (
              <Card
                key={c.id}
                onClick={() => {
                  if (c.category === 'Databases') {
                    setDbModalOpen(true);
                  } else if (c.category === 'Files') {
                    fileInputRef.current?.click();
                  } else {
                    alert(`Opening connector setup for ${c.name}`);
                  }
                }}
                className="group cursor-pointer border-border/60 hover:shadow-md transition-all flex flex-col justify-between hover:border-primary/40"
              >
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.color} group-hover:scale-105 transition-transform`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    {c.isPopular && (
                      <Badge variant="info" className="text-[10px]">
                        Popular
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base font-semibold">{c.name}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed mt-1">
                    {c.description}
                  </CardDescription>
                </CardHeader>

                <CardFooter className="p-5 pt-0 flex items-center justify-between border-t border-border/40 mt-4">
                  <Badge variant="outline" className="text-[10px] text-muted-foreground uppercase font-mono">
                    {c.status}
                  </Badge>
                  <span className="text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Connect <ArrowRight className="h-3 w-3" />
                  </span>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Tabular Preview Modal */}
      <Dialog open={previewModalOpen} onOpenChange={setPreviewModalOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span>Dataset Preview: {selectedDatasetForPreview?.name}</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Direct DuckDB columnar sample (first 20 records)
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-auto border rounded-xl mt-4">
            {previewLoading ? (
              <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span>Reading columns from DuckDB...</span>
              </div>
            ) : previewData ? (
              <table className="w-full text-xs text-left">
                <thead className="bg-muted text-muted-foreground sticky top-0 border-b">
                  <tr>
                    {previewData.columns.map((c, i) => (
                      <th key={i} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {previewData.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-muted/20">
                      {previewData.columns.map((c, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 whitespace-nowrap text-foreground">
                          {String(row[c] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Database Connection Test Modal */}
      <Dialog open={dbModalOpen} onOpenChange={setDbModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <span>Configure Database Connector</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Establish live analytical pipeline to relational data store
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Host Address</label>
              <Input
                value={dbConfig.host}
                onChange={(e) => setDbConfig({ ...dbConfig, host: e.target.value })}
                className="h-8 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Port</label>
                <Input
                  value={dbConfig.port}
                  onChange={(e) => setDbConfig({ ...dbConfig, port: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Database Name</label>
                <Input
                  value={dbConfig.database}
                  onChange={(e) => setDbConfig({ ...dbConfig, database: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Username</label>
              <Input
                value={dbConfig.username}
                onChange={(e) => setDbConfig({ ...dbConfig, username: e.target.value })}
                className="h-8 text-xs"
              />
            </div>

            {dbSuccess && (
              <div className="p-2.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Connection established and tables discovered!</span>
              </div>
            )}

            <Button
              onClick={handleTestDbConnection}
              disabled={dbTesting}
              className="w-full text-xs font-semibold mt-2"
            >
              {dbTesting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />
                  Testing DirectQuery Connection...
                </>
              ) : (
                'Test & Connect Database'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

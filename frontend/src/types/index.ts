export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  role: 'admin' | 'editor' | 'viewer' | string;
  is_active: boolean;
  created_at: string;
}

export interface DatasetColumn {
  name: string;
  data_type: 'string' | 'number' | 'date' | 'boolean' | 'datetime' | string;
  original_type?: string;
  sample_values?: (string | number | boolean | null)[];
  null_count?: number;
  distinct_count?: number;
  min_value?: number | string | null;
  max_value?: number | string | null;
  mean_value?: number | null;
}

export interface Dataset {
  id: string;
  name: string;
  description?: string | null;
  file_type?: string;
  source_type: 'csv' | 'excel' | 'json' | 'database' | 'api' | string;
  row_count: number;
  column_count: number;
  size_bytes?: number;
  columns?: DatasetColumn[];
  created_at: string;
  updated_at?: string;
  status?: 'ready' | 'processing' | 'error';
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
  datasets_count?: number;
  reports_count?: number;
}

export interface ChartConfig {
  id?: string;
  chart_type: 'bar' | 'line' | 'area' | 'pie' | 'scatter' | 'kpi' | 'table' | 'radar';
  title: string;
  description?: string;
  x_axis?: string;
  y_axis?: string[];
  category?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  color_palette?: string[];
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  limit?: number;
  show_legend?: boolean;
  show_grid?: boolean;
}

export interface FilterConfig {
  column: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';
  value: string | number | boolean | (string | number)[];
}

export interface Report {
  id: string;
  name: string;
  description?: string;
  dataset_id: string;
  charts: ChartConfig[];
  filters?: FilterConfig[];
  layout?: Record<string, any>;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  reports?: Report[];
  layout?: {
    i: string;
    x: number;
    y: number;
    w: number;
    h: number;
    chart_id: string;
  }[];
  refresh_interval?: number;
  is_favorite?: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

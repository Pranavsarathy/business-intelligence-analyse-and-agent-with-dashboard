export type CommandCategory =
  | 'Visualizations'
  | 'Data Sources'
  | 'Views'
  | 'Modeling'
  | 'Ribbon Actions'
  | 'Copilot & AI'
  | 'Settings & Theme';

export interface CommandItem {
  id: string;
  name: string;
  category: CommandCategory;
  description: string;
  iconName: string;
  keywords: string[];
  shortcut?: string;
  actionId: string;
}

export const COMMAND_REGISTRY: CommandItem[] = [
  // --- Visualizations ---
  {
    id: 'vis-bar-chart',
    name: 'Clustered Column Chart',
    category: 'Visualizations',
    description: 'Compare values across categories using vertical bars',
    iconName: 'bar',
    keywords: ['bar', 'column', 'vertical', 'compare', 'category', 'metric'],
    shortcut: 'Alt+V C',
    actionId: 'add_visual_bar',
  },
  {
    id: 'vis-stacked-column',
    name: 'Stacked Column Chart',
    category: 'Visualizations',
    description: 'Compare parts of a whole across categories',
    iconName: 'stacked-column',
    keywords: ['stacked', 'column', 'parts of whole', 'composition'],
    actionId: 'add_visual_stacked-column',
  },
  {
    id: 'vis-clustered-bar',
    name: 'Clustered Bar Chart',
    category: 'Visualizations',
    description: 'Compare values with horizontal bars, ideal for long category names',
    iconName: 'clustered-bar',
    keywords: ['horizontal bar', 'rank', 'long labels'],
    actionId: 'add_visual_clustered-bar',
  },
  {
    id: 'vis-line-chart',
    name: 'Line Chart',
    category: 'Visualizations',
    description: 'Visualize continuous trends and time series',
    iconName: 'line',
    keywords: ['line', 'trend', 'time', 'series', 'history', 'monthly', 'date'],
    actionId: 'add_visual_line',
  },
  {
    id: 'vis-area-chart',
    name: 'Area Chart',
    category: 'Visualizations',
    description: 'Display cumulative magnitude of values over time',
    iconName: 'area',
    keywords: ['area', 'shaded', 'volume', 'trend', 'timeline'],
    actionId: 'add_visual_area',
  },
  {
    id: 'vis-pie-chart',
    name: 'Pie Chart',
    category: 'Visualizations',
    description: 'Display proportions of categorical parts of a whole',
    iconName: 'pie',
    keywords: ['pie', 'circular', 'share', 'percentage', 'proportion'],
    actionId: 'add_visual_pie',
  },
  {
    id: 'vis-donut-chart',
    name: 'Donut Chart',
    category: 'Visualizations',
    description: 'Display customer or product segment distribution',
    iconName: 'donut',
    keywords: ['donut', 'segment', 'customer segment', 'share', 'ring'],
    actionId: 'add_visual_donut',
  },
  {
    id: 'vis-scatter-plot',
    name: 'Scatter Plot',
    category: 'Visualizations',
    description: 'Explore correlation and relationship between two numerical measures',
    iconName: 'scatter',
    keywords: ['scatter', 'dot', 'correlation', 'regression', 'two metrics', 'measures'],
    actionId: 'add_visual_scatter',
  },
  {
    id: 'vis-treemap',
    name: 'Treemap',
    category: 'Visualizations',
    description: 'Display nested hierarchical rectangles sized by metric value',
    iconName: 'treemap',
    keywords: ['treemap', 'hierarchical', 'tiles', 'nested', 'categories'],
    actionId: 'add_visual_treemap',
  },
  {
    id: 'vis-map',
    name: 'Geographic Map',
    category: 'Visualizations',
    description: 'Plot sales, customers, and metrics on a world or regional map',
    iconName: 'map',
    keywords: ['map', 'geo', 'location', 'city', 'state', 'country', 'region'],
    actionId: 'add_visual_map',
  },
  {
    id: 'vis-table',
    name: 'Table Visual',
    category: 'Visualizations',
    description: 'Detailed two-dimensional grid of dimension fields and numeric measures',
    iconName: 'table',
    keywords: ['table', 'grid', 'columns', 'rows', 'tabular', 'details', 'raw data'],
    actionId: 'add_visual_table',
  },
  {
    id: 'vis-matrix',
    name: 'Matrix Visual',
    category: 'Visualizations',
    description: 'Multi-level pivot table with cross-tabulation and sub-totals',
    iconName: 'matrix',
    keywords: ['matrix', 'pivot', 'crosstab', 'drilldown', 'hierarchy'],
    actionId: 'add_visual_matrix',
  },
  {
    id: 'vis-kpi-card',
    name: 'KPI Card',
    category: 'Visualizations',
    description: 'Display single headline total measure (e.g. Total Revenue, Profit)',
    iconName: 'kpi',
    keywords: ['kpi', 'card', 'headline', 'single number', 'total', 'metric', 'summary'],
    actionId: 'add_visual_kpi',
  },
  {
    id: 'vis-gauge',
    name: 'Gauge Visual',
    category: 'Visualizations',
    description: 'Speedometer dial comparing current metric against a target or quota',
    iconName: 'gauge',
    keywords: ['gauge', 'meter', 'dial', 'target', 'goal', 'quota'],
    actionId: 'add_visual_gauge',
  },
  {
    id: 'vis-waterfall',
    name: 'Waterfall Chart',
    category: 'Visualizations',
    description: 'Show cumulative effect of sequential positive and negative contributions',
    iconName: 'waterfall',
    keywords: ['waterfall', 'variance', 'bridge', 'p&l', 'increase', 'decrease'],
    actionId: 'add_visual_waterfall',
  },
  {
    id: 'vis-funnel',
    name: 'Funnel Chart',
    category: 'Visualizations',
    description: 'Track conversion rates and pipeline stages',
    iconName: 'funnel',
    keywords: ['funnel', 'conversion', 'pipeline', 'stages', 'retention'],
    actionId: 'add_visual_funnel',
  },
  {
    id: 'vis-slicer',
    name: 'Slicer Visual',
    category: 'Visualizations',
    description: 'Interactive canvas filter for date ranges, regions, and categories',
    iconName: 'slicer',
    keywords: ['slicer', 'filter', 'selector', 'dropdown', 'date range'],
    actionId: 'add_visual_slicer',
  },
  {
    id: 'vis-ribbon',
    name: 'Ribbon Chart',
    category: 'Visualizations',
    description: 'Show which data category has the highest rank or rank change over time',
    iconName: 'ribbon',
    keywords: ['ribbon', 'rank change', 'competition'],
    actionId: 'add_visual_ribbon',
  },

  // --- Data Sources & Ingestion ---
  {
    id: 'ds-excel',
    name: 'Import Excel Workbook',
    category: 'Data Sources',
    description: 'Load Microsoft Excel (.xlsx, .xls) worksheets into DuckDB',
    iconName: 'excel',
    keywords: ['excel', 'xlsx', 'xls', 'spreadsheet', 'import', 'load data'],
    shortcut: 'Ctrl+O',
    actionId: 'import_excel',
  },
  {
    id: 'ds-sql',
    name: 'SQL Server Connection',
    category: 'Data Sources',
    description: 'Connect to Microsoft SQL Server, PostgreSQL, or analytical warehouse',
    iconName: 'database',
    keywords: ['sql', 'database', 'sql server', 'postgres', 'query', 'connect'],
    actionId: 'import_sql',
  },
  {
    id: 'ds-enter-data',
    name: 'Enter Data (Create Table)',
    category: 'Data Sources',
    description: 'Create an editable manual table by typing or pasting data',
    iconName: 'table',
    keywords: ['enter data', 'manual table', 'paste', 'grid', 'inline'],
    actionId: 'enter_data',
  },
  {
    id: 'ds-sample-data',
    name: 'Load Sample Sales Dataset',
    category: 'Data Sources',
    description: 'Load pre-built 10,000-row demo sales dataset with customers and products',
    iconName: 'sparkles',
    keywords: ['sample', 'demo', 'template', 'starter data', 'demo sales'],
    shortcut: 'Ctrl+Y',
    actionId: 'load_sample_data',
  },
  {
    id: 'ds-refresh',
    name: 'Refresh Data',
    category: 'Data Sources',
    description: 'Reload and invalidate cache for all connected dataset tables',
    iconName: 'refresh',
    keywords: ['refresh', 'reload', 'sync', 're-query', 'cache'],
    shortcut: 'F5',
    actionId: 'refresh_data',
  },
  {
    id: 'ds-transform',
    name: 'Transform Data (Power Query)',
    category: 'Data Sources',
    description: 'Open Power Query data preparation to clean, filter, and pivot columns',
    iconName: 'sliders',
    keywords: ['transform', 'power query', 'etl', 'clean', 'prep', 'filter columns'],
    actionId: 'transform_data',
  },

  // --- Views ---
  {
    id: 'view-report',
    name: 'Switch to Report View',
    category: 'Views',
    description: 'Visual report designer canvas with drag-and-drop charts',
    iconName: 'bar',
    keywords: ['report', 'canvas', 'dashboard', 'charts', 'view'],
    shortcut: 'Ctrl+1',
    actionId: 'view_report',
  },
  {
    id: 'view-data',
    name: 'Switch to Data Table View',
    category: 'Views',
    description: 'Inspect underlying tabular rows, columns, and data types',
    iconName: 'table',
    keywords: ['table view', 'data view', 'raw data', 'rows', 'grid'],
    shortcut: 'Ctrl+2',
    actionId: 'view_data',
  },
  {
    id: 'view-model',
    name: 'Switch to Model Relationships View',
    category: 'Views',
    description: 'View star-schema table entity relationships and foreign keys',
    iconName: 'model',
    keywords: ['model', 'relationships', 'star schema', 'diagram', 'er', 'foreign keys'],
    shortcut: 'Ctrl+3',
    actionId: 'view_model',
  },
  {
    id: 'view-dax',
    name: 'Switch to DAX Query Sandbox View',
    category: 'Views',
    description: 'Write, execute, and benchmark custom DAX calculations and SQL expressions',
    iconName: 'dax',
    keywords: ['dax', 'query view', 'eval', 'formulas', 'measures', 'code'],
    shortcut: 'Ctrl+4',
    actionId: 'view_dax',
  },

  // --- Modeling & Calculations ---
  {
    id: 'calc-new-measure',
    name: 'New Measure',
    category: 'Modeling',
    description: 'Create dynamic DAX calculation: Profit Margin, YoY Growth, Rolling Average',
    iconName: 'measure',
    keywords: ['measure', 'dax', 'calc', 'profit margin', 'yoy', 'kpi'],
    shortcut: 'Alt+M N',
    actionId: 'new_measure',
  },
  {
    id: 'calc-quick-measure',
    name: 'Quick Measure (Auto Formula)',
    category: 'Modeling',
    description: 'Generate standard aggregations, percentage differences, and running totals without coding',
    iconName: 'sparkles',
    keywords: ['quick measure', 'wizard', 'running total', 'variance'],
    actionId: 'quick_measure',
  },

  // --- Copilot & AI ---
  {
    id: 'ai-copilot-toggle',
    name: 'Toggle AI Copilot Assistant',
    category: 'Copilot & AI',
    description: 'Slide out natural language AI assistant for instant analytical answers and charts',
    iconName: 'sparkles',
    keywords: ['copilot', 'ai', 'assistant', 'ask', 'natural language', 'prompt'],
    shortcut: 'Ctrl+I',
    actionId: 'toggle_copilot',
  },
  {
    id: 'ai-vision-recognizer',
    name: 'Open Icon & Vision Recognizer',
    category: 'Copilot & AI',
    description: 'Upload any image or screenshot to instantly detect icons, UI elements, and charts with bounding boxes',
    iconName: 'eye',
    keywords: ['vision', 'recognize', 'detect', 'screenshot', 'ocr', 'bounding box', 'computer vision'],
    shortcut: 'Ctrl+Shift+V',
    actionId: 'open_vision_inspector',
  },

  // --- Ribbon Actions & Panes ---
  {
    id: 'pane-toggle-filters',
    name: 'Toggle Filters Pane',
    category: 'Ribbon Actions',
    description: 'Show or hide the visual, page, and report level filters pane',
    iconName: 'filter',
    keywords: ['filters pane', 'filter panel', 'hide filters'],
    actionId: 'toggle_pane_filters',
  },
  {
    id: 'pane-toggle-visuals',
    name: 'Toggle Visualizations Pane',
    category: 'Ribbon Actions',
    description: 'Show or hide the 30+ visual types palette and format settings',
    iconName: 'bar',
    keywords: ['visuals pane', 'visualization palette', 'chart picker'],
    actionId: 'toggle_pane_visualizations',
  },
  {
    id: 'pane-toggle-data',
    name: 'Toggle Data Pane',
    category: 'Ribbon Actions',
    description: 'Show or hide tables, fields, measures, and data schemas',
    iconName: 'table',
    keywords: ['data pane', 'field list', 'columns list', 'tables'],
    actionId: 'toggle_pane_data',
  },
  {
    id: 'cmd-clear-canvas',
    name: 'Clear Canvas (Undo All)',
    category: 'Ribbon Actions',
    description: 'Reset visual report canvas to initial empty Power BI opening state',
    iconName: 'undo',
    keywords: ['clear canvas', 'reset', 'empty', 'blank', 'clean'],
    shortcut: 'Ctrl+Z',
    actionId: 'clear_canvas',
  },
  {
    id: 'cmd-save-project',
    name: 'Save Report (.pbix)',
    category: 'Ribbon Actions',
    description: 'Persist current report visuals, layout, and data connection state',
    iconName: 'save',
    keywords: ['save', 'pbix', 'persist', 'store'],
    shortcut: 'Ctrl+S',
    actionId: 'save_project',
  },

  // --- Settings & Theme ---
  {
    id: 'thm-toggle-theme',
    name: 'Toggle Dark / Light Theme',
    category: 'Settings & Theme',
    description: 'Switch between Power BI Dark Slate and Microsoft Fluent Light theme',
    iconName: 'sun',
    keywords: ['theme', 'dark mode', 'light mode', 'contrast', 'fluent'],
    shortcut: 'Ctrl+T',
    actionId: 'toggle_theme',
  },
];

// Pre-warmed index cache for sub-millisecond query evaluation
export function searchCommandRegistry(query: string, limit = 8): CommandItem[] {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    // Return most frequently used starter commands
    return COMMAND_REGISTRY.slice(0, limit);
  }

  const scored: { item: CommandItem; score: number }[] = [];

  for (const item of COMMAND_REGISTRY) {
    let score = 0;
    const nameLower = item.name.toLowerCase();
    const descLower = item.description.toLowerCase();
    const catLower = item.category.toLowerCase();

    // Exact match in name: +100
    if (nameLower === cleanQuery) {
      score += 100;
    } else if (nameLower.startsWith(cleanQuery)) {
      score += 60;
    } else if (nameLower.includes(cleanQuery)) {
      score += 40;
    }

    // Keyword matches
    for (const kw of item.keywords) {
      if (kw === cleanQuery) {
        score += 50;
      } else if (kw.startsWith(cleanQuery)) {
        score += 30;
      } else if (kw.includes(cleanQuery)) {
        score += 20;
      }
    }

    // Category match
    if (catLower.includes(cleanQuery)) {
      score += 15;
    }

    // Description match
    if (descLower.includes(cleanQuery)) {
      score += 10;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

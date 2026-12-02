import { create } from 'zustand';

export type DesktopView = 'report' | 'data' | 'model' | 'dax' | 'copilot';

export interface VisualTile {
  id: string;
  type: string;
  title: string;
  dimension: string;
  metric: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  customText?: string;
  themeColor?: string;
}

export interface EnhancedField {
  name: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'percent' | 'geo';
  isMeasure?: boolean;
  defaultAgg?: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX' | 'DISTINCT';
  suggestedVisual?: string;
}

export interface TableDefinition {
  name: string;
  rowCount: number;
  fields: EnhancedField[];
}

export interface DesktopState {
  // AI Assistant state
  aiPanelOpen: boolean;
  setAiPanelOpen: (open: boolean) => void;
  aiConversation: { role: 'user' | 'assistant'; content: string; timestamp: string }[];
  addAiMessage: (msg: { role: 'user' | 'assistant'; content: string }) => void;
  clearAiConversation: () => void;
  aiRunning: boolean;
  setAiRunning: (running: boolean) => void;
  aiStatusMessage: string;
  setAiStatusMessage: (msg: string) => void;
  // Execute AI actions
  executeAiActions: (actions: any[]) => Promise<void>;
  currentView: DesktopView;
  setCurrentView: (view: DesktopView) => void;

  hasDataLoaded: boolean;
  setHasDataLoaded: (loaded: boolean) => void;

  activeRibbonTab: string;
  setActiveRibbonTab: (tab: string) => void;

  activePage: string;
  pages: string[];
  setActivePage: (page: string) => void;
  addPage: () => void;
  deletePage: (page: string) => void;

  panesOpen: {
    filters: boolean;
    visualizations: boolean;
    data: boolean;
    copilot: boolean;
    performance: boolean;
    selection: boolean;
  };
  togglePane: (pane: 'filters' | 'visualizations' | 'data' | 'copilot' | 'performance' | 'selection') => void;

  selectedVisualId: string | null;
  setSelectedVisualId: (id: string | null) => void;

  visuals: VisualTile[];
  addVisual: (type: string) => void;
  changeVisualType: (type: string) => void;
  removeVisual: (id: string) => void;
  updateVisual: (id: string, updates: Partial<VisualTile>) => void;
  duplicateVisual: (id: string) => void;
  loadSampleDashboard: (tableName?: string) => void;
  clearCanvas: () => void;

  // Clipboard & Undo/Redo
  clipboardVisual: VisualTile | null;
  copyVisual: () => void;
  cutVisual: () => void;
  pasteVisual: () => void;
  undoStack: VisualTile[][];
  redoStack: VisualTile[][];
  undo: () => void;
  redo: () => void;
  pushUndo: () => void;

  // Layout & Zoom
  layoutMode: 'desktop' | 'mobile';
  setLayoutMode: (mode: 'desktop' | 'mobile') => void;
  zoomLevel: number;
  setZoomLevel: (zoom: number) => void;

  // Data & Fields
  selectedTable: string;
  setSelectedTable: (table: string) => void;
  selectedField: { table: string; field: string } | null;
  setSelectedField: (field: { table: string; field: string } | null) => void;
  applyFieldToVisual: (table: string, field: string, isMeasure?: boolean) => void;

  // Sensitivity
  sensitivity: string;
  setSensitivity: (level: string) => void;

  // Modals & Panels
  sqlModalOpen: boolean;
  setSqlModalOpen: (open: boolean) => void;

  enterDataModalOpen: boolean;
  setEnterDataModalOpen: (open: boolean) => void;

  recoveryBannerVisible: boolean;
  setRecoveryBannerVisible: (visible: boolean) => void;

  recoveredFilesModalOpen: boolean;
  setRecoveredFilesModalOpen: (open: boolean) => void;

  publishModalOpen: boolean;
  setPublishModalOpen: (open: boolean) => void;

  shareModalOpen: boolean;
  setShareModalOpen: (open: boolean) => void;

  daxMeasureModalOpen: boolean;
  setDaxMeasureModalOpen: (open: boolean) => void;

  quickMeasureModalOpen: boolean;
  setQuickMeasureModalOpen: (open: boolean) => void;

  aboutModalOpen: boolean;
  setAboutModalOpen: (open: boolean) => void;

  // Themes & Canvas Settings
  canvasTheme: 'default' | 'citypark' | 'sunset' | 'highcontrast' | 'dark';
  setCanvasTheme: (theme: 'default' | 'citypark' | 'sunset' | 'highcontrast' | 'dark') => void;
  showGridlines: boolean;
  setShowGridlines: (show: boolean) => void;
  snapToGrid: boolean;
  setSnapToGrid: (snap: boolean) => void;

  // Custom Measures created by user
  customMeasures: { name: string; formula: string; table: string }[];
  addCustomMeasure: (name: string, formula: string, table: string) => void;

  // Custom / Ingested Tables
  customTables: TableDefinition[];
  addCustomTable: (table: TableDefinition) => void;
}

const DEFAULT_SAMPLE_VISUALS: VisualTile[] = [
  {
    id: 'kpi-rev',
    type: 'kpi',
    title: 'Total Gross Revenue',
    dimension: 'month',
    metric: 'revenue',
  },
  {
    id: 'kpi-prof',
    type: 'kpi',
    title: 'Total Net Profit',
    dimension: 'month',
    metric: 'profit',
  },
  {
    id: 'kpi-ord',
    type: 'kpi',
    title: 'Total Transactions',
    dimension: 'month',
    metric: 'quantity',
  },
  {
    id: 'kpi-aov',
    type: 'kpi',
    title: 'Average Order Value',
    dimension: 'month',
    metric: 'unit_price',
  },
  {
    id: 'chart-trend',
    type: 'area',
    title: 'Monthly Revenue & Profit Trajectory',
    dimension: 'month',
    metric: 'revenue',
  },
  {
    id: 'chart-cat',
    type: 'bar',
    title: 'Revenue & Margin by Category',
    dimension: 'category',
    metric: 'revenue',
  },
  {
    id: 'chart-seg',
    type: 'donut',
    title: 'Customer Segment Distribution',
    dimension: 'customer_segment',
    metric: 'revenue',
  },
  {
    id: 'table-products',
    type: 'table',
    title: 'Top SKU Catalog Performance',
    dimension: 'product_name',
    metric: 'profit',
  },
];

export const useDesktopStore = create<DesktopState>((set, get) => ({
  aiPanelOpen: false,
  setAiPanelOpen: (open) => set({ aiPanelOpen: open }),
  aiConversation: [],
  addAiMessage: (msg) =>
    set((state) => ({
      aiConversation: [
        ...state.aiConversation,
        { ...msg, timestamp: new Date().toISOString() },
      ],
    })),
  clearAiConversation: () => set({ aiConversation: [] }),
  aiRunning: false,
  setAiRunning: (running) => set({ aiRunning: running }),
  aiStatusMessage: '',
  setAiStatusMessage: (msg) => set({ aiStatusMessage: msg }),
  executeAiActions: async (actions) => {
    const store = get();
    for (const act of actions || []) {
      const actionName = act?.action || act?.type;
      store.setAiStatusMessage(`Executing ${actionName || 'action'}...`);
      switch (actionName) {
        case 'addVisual':
        case 'createChart':
          store.addVisual(act.visualType || act.chartType || act.type || 'bar');
          break;
        case 'changeVisualType':
          store.changeVisualType(act.visualType || act.type || 'bar');
          break;
        case 'removeVisual':
        case 'deleteChart':
          if (act.id) store.removeVisual(act.id);
          break;
        case 'updateVisual':
        case 'updateChart':
          if (act.id && act.updates) store.updateVisual(act.id, act.updates);
          break;
        case 'setCanvasTheme':
        case 'changeTheme':
          store.setCanvasTheme(act.theme || 'default');
          break;
        case 'loadSampleDashboard':
        case 'createDashboard':
          store.loadSampleDashboard(act.table);
          break;
        case 'addCustomMeasure':
        case 'createMeasure':
          if (act.name && act.formula) {
            store.addCustomMeasure(act.name, act.formula, act.table || store.selectedTable);
          }
          break;
        case 'undo':
          store.undo();
          break;
        case 'redo':
          store.redo();
          break;
        case 'clearCanvas':
          store.clearCanvas();
          break;
        default:
          break;
      }
    }
    store.setAiStatusMessage('');
  },

  currentView: 'report',
  setCurrentView: (view) => set({ currentView: view }),

  hasDataLoaded: false,
  setHasDataLoaded: (loaded) => set({ hasDataLoaded: loaded }),

  activeRibbonTab: 'Home',
  setActiveRibbonTab: (tab) => set({ activeRibbonTab: tab }),

  activePage: 'Page 1',
  pages: ['Page 1'],
  setActivePage: (page) => set({ activePage: page }),
  addPage: () => {
    const pages = get().pages;
    const newPage = `Page ${pages.length + 1}`;
    set({ pages: [...pages, newPage], activePage: newPage });
  },
  deletePage: (page) => {
    const pages = get().pages.filter((p) => p !== page);
    if (pages.length === 0) pages.push('Page 1');
    set({ pages, activePage: pages[0] });
  },

  panesOpen: {
    filters: false,
    visualizations: true,
    data: false,
    copilot: false,
    performance: false,
    selection: false,
  },
  togglePane: (pane) =>
    set((state) => ({
      panesOpen: {
        ...state.panesOpen,
        [pane]: !state.panesOpen[pane],
      },
    })),

  selectedVisualId: null,
  setSelectedVisualId: (id) => set({ selectedVisualId: id }),

  visuals: [],

  pushUndo: () => {
    const current = get().visuals;
    set((state) => ({
      undoStack: [...state.undoStack.slice(-15), current],
      redoStack: [],
    }));
  },

  addVisual: (type) => {
    const selectedId = get().selectedVisualId;
    const currentVisuals = get().visuals;

    // If a visual is currently selected, CHANGE its type on the fly (exact Power BI behavior)
    if (selectedId && currentVisuals.some((v) => v.id === selectedId)) {
      get().changeVisualType(type);
      return;
    }

    // Otherwise, create a new visual of that type
    get().pushUndo();
    const id = `vis-${Date.now()}`;
    const newVisual: VisualTile = {
      id,
      type,
      title: `${type.toUpperCase()} Visual`,
      dimension: type === 'line' || type === 'area' ? 'month' : 'category',
      metric: 'revenue',
    };

    set((state) => ({
      visuals: [...state.visuals, newVisual],
      selectedVisualId: id,
      hasDataLoaded: true,
    }));
  },

  changeVisualType: (type) => {
    const selectedId = get().selectedVisualId;
    if (!selectedId) return;

    get().pushUndo();
    set((state) => ({
      visuals: state.visuals.map((v) =>
        v.id === selectedId
          ? {
              ...v,
              type,
              title: `${v.title.split(' - ')[0]} (${type.toUpperCase()})`,
            }
          : v
      ),
    }));
  },

  removeVisual: (id) => {
    get().pushUndo();
    set((state) => ({
      visuals: state.visuals.filter((v) => v.id !== id),
      selectedVisualId: state.selectedVisualId === id ? null : state.selectedVisualId,
    }));
  },

  updateVisual: (id, updates) => {
    get().pushUndo();
    set((state) => ({
      visuals: state.visuals.map((v) => (v.id === id ? { ...v, ...updates } : v)),
    }));
  },

  duplicateVisual: (id) => {
    const target = get().visuals.find((v) => v.id === id);
    if (!target) return;
    get().pushUndo();
    const clone: VisualTile = {
      ...target,
      id: `vis-${Date.now()}`,
      title: `${target.title} (Copy)`,
    };
    set((state) => ({
      visuals: [...state.visuals, clone],
      selectedVisualId: clone.id,
    }));
  },

  // Clipboard operations
  clipboardVisual: null,
  copyVisual: () => {
    const id = get().selectedVisualId;
    if (!id) return;
    const target = get().visuals.find((v) => v.id === id);
    if (target) {
      set({ clipboardVisual: { ...target } });
    }
  },
  cutVisual: () => {
    const id = get().selectedVisualId;
    if (!id) return;
    const target = get().visuals.find((v) => v.id === id);
    if (target) {
      get().pushUndo();
      set((state) => ({
        clipboardVisual: { ...target },
        visuals: state.visuals.filter((v) => v.id !== id),
        selectedVisualId: null,
      }));
    }
  },
  pasteVisual: () => {
    const clip = get().clipboardVisual;
    get().pushUndo();
    const id = `vis-${Date.now()}`;
    const newVisual: VisualTile = clip
      ? { ...clip, id, title: `${clip.title} (Pasted)` }
      : {
          id,
          type: 'bar',
          title: 'New Bar Visual',
          dimension: 'category',
          metric: 'revenue',
        };

    set((state) => ({
      visuals: [...state.visuals, newVisual],
      selectedVisualId: id,
      hasDataLoaded: true,
    }));
  },

  undoStack: [],
  redoStack: [],
  undo: () => {
    const { undoStack, visuals } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set({
      undoStack: undoStack.slice(0, -1),
      redoStack: [...get().redoStack, visuals],
      visuals: prev,
      hasDataLoaded: prev.length > 0,
    });
  },
  redo: () => {
    const { redoStack, visuals } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set({
      redoStack: redoStack.slice(0, -1),
      undoStack: [...get().undoStack, visuals],
      visuals: next,
      hasDataLoaded: next.length > 0,
    });
  },

  loadSampleDashboard: (tableName?: string) =>
    set((state) => ({
      hasDataLoaded: true,
      selectedTable: tableName || (state.selectedTable && state.selectedTable !== 'demo_sales' ? state.selectedTable : 'demo_sales'),
      visuals: [...DEFAULT_SAMPLE_VISUALS],
      selectedVisualId: 'chart-trend',
    })),

  clearCanvas: () => {
    get().pushUndo();
    set({ visuals: [], selectedVisualId: null, hasDataLoaded: false });
  },

  // Layout & Zoom
  layoutMode: 'desktop',
  setLayoutMode: (mode) => set({ layoutMode: mode }),
  zoomLevel: 82,
  setZoomLevel: (zoom) => set({ zoomLevel: zoom }),

  // Data & Fields
  selectedTable: 'demo_sales',
  setSelectedTable: (table) => set({ selectedTable: table }),

  selectedField: null,
  setSelectedField: (field) => set({ selectedField: field }),

  applyFieldToVisual: (table, field, isMeasure) => {
    const selectedId = get().selectedVisualId;
    set({ selectedField: { table, field }, selectedTable: table });

    // If visual is selected, bind the field directly
    if (selectedId) {
      get().pushUndo();
      set((state) => ({
        visuals: state.visuals.map((v) => {
          if (v.id === selectedId) {
            return isMeasure
              ? { ...v, metric: field, title: `${v.title.split(' by ')[0]} by ${field}` }
              : { ...v, dimension: field, title: `${field.toUpperCase()} Performance` };
          }
          return v;
        }),
      }));
    } else {
      // Add a visual for this field
      get().addVisual(isMeasure ? 'bar' : 'donut');
    }
  },

  // Sensitivity
  sensitivity: 'General',
  setSensitivity: (level) => set({ sensitivity: level }),

  // Modals
  sqlModalOpen: false,
  setSqlModalOpen: (open) => set({ sqlModalOpen: open }),

  enterDataModalOpen: false,
  setEnterDataModalOpen: (open) => set({ enterDataModalOpen: open }),

  recoveryBannerVisible: true,
  setRecoveryBannerVisible: (visible) => set({ recoveryBannerVisible: visible }),

  recoveredFilesModalOpen: false,
  setRecoveredFilesModalOpen: (open) => set({ recoveredFilesModalOpen: open }),

  publishModalOpen: false,
  setPublishModalOpen: (open) => set({ publishModalOpen: open }),

  shareModalOpen: false,
  setShareModalOpen: (open) => set({ shareModalOpen: open }),

  daxMeasureModalOpen: false,
  setDaxMeasureModalOpen: (open) => set({ daxMeasureModalOpen: open }),

  quickMeasureModalOpen: false,
  setQuickMeasureModalOpen: (open) => set({ quickMeasureModalOpen: open }),

  aboutModalOpen: false,
  setAboutModalOpen: (open) => set({ aboutModalOpen: open }),

  // Canvas Themes & Grid
  canvasTheme: 'default',
  setCanvasTheme: (theme) => set({ canvasTheme: theme }),
  showGridlines: false,
  setShowGridlines: (show) => set({ showGridlines: show }),
  snapToGrid: true,
  setSnapToGrid: (snap) => set({ snapToGrid: snap }),

  // Custom Measures
  customMeasures: [
    { name: 'Total Revenue', formula: 'SUM(demo_sales[revenue])', table: 'demo_sales' },
    { name: 'Total Profit', formula: 'SUM(demo_sales[profit])', table: 'demo_sales' },
    { name: 'Profit Margin %', formula: 'DIVIDE([Total Profit], [Total Revenue]) * 100', table: 'demo_sales' },
  ],
  addCustomMeasure: (name, formula, table) =>
    set((state) => ({
      customMeasures: [...state.customMeasures, { name, formula, table }],
    })),

  // Custom / Ingested Tables
  customTables: [],
  addCustomTable: (table) =>
    set((state) => ({
      customTables: [...state.customTables.filter((t) => t.name !== table.name), table],
      selectedTable: table.name,
      hasDataLoaded: true,
    })),
}));

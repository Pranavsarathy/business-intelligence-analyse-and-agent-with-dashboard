import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

// -------------------------------------------------------------
// Power BI Desktop Visual Icons (Crisp, High-DPI SVGs)
// -------------------------------------------------------------

export const BarChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="7" width="3" height="7" rx="0.5" fill="#3B82F6" />
    <rect x="6.5" y="4" width="3" height="10" rx="0.5" fill="#0EA5E9" />
    <rect x="11" y="2" width="3" height="12" rx="0.5" fill="#F59E0B" />
  </svg>
));
BarChartIcon.displayName = 'BarChartIcon';

export const StackedColumnIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="9" width="3.5" height="5" rx="0.5" fill="#3B82F6" />
    <rect x="2" y="4" width="3.5" height="4.5" rx="0.5" fill="#10B981" />
    <rect x="6.5" y="7" width="3.5" height="7" rx="0.5" fill="#3B82F6" />
    <rect x="6.5" y="2" width="3.5" height="4.5" rx="0.5" fill="#10B981" />
    <rect x="11" y="5" width="3" height="9" rx="0.5" fill="#3B82F6" />
  </svg>
));
StackedColumnIcon.displayName = 'StackedColumnIcon';

export const ClusteredBarIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="2" width="8" height="2.5" rx="0.5" fill="#3B82F6" />
    <rect x="2" y="5" width="12" height="2.5" rx="0.5" fill="#0EA5E9" />
    <rect x="2" y="9" width="6" height="2.5" rx="0.5" fill="#3B82F6" />
    <rect x="2" y="12" width="10" height="2.5" rx="0.5" fill="#0EA5E9" />
  </svg>
));
ClusteredBarIcon.displayName = 'ClusteredBarIcon';

export const StackedBarIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="3" width="6" height="3" fill="#3B82F6" />
    <rect x="8.5" y="3" width="5.5" height="3" fill="#10B981" />
    <rect x="2" y="8" width="4" height="3" fill="#3B82F6" />
    <rect x="6.5" y="8" width="8" height="3" fill="#10B981" />
    <rect x="2" y="13" width="8" height="2" fill="#3B82F6" />
  </svg>
));
StackedBarIcon.displayName = 'StackedBarIcon';

export const LineChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <path d="M2 12L6 7L10 9L14 3" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="2" cy="12" r="1.5" fill="#F59E0B" />
    <circle cx="6" cy="7" r="1.5" fill="#F59E0B" />
    <circle cx="10" cy="9" r="1.5" fill="#F59E0B" />
    <circle cx="14" cy="3" r="1.5" fill="#F59E0B" />
    <line x1="2" y1="14" x2="14" y2="14" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
  </svg>
));
LineChartIcon.displayName = 'LineChartIcon';

export const AreaChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <path d="M2 13L6 8L10 10L14 4V13H2Z" fill="#3B82F6" fillOpacity="0.35" />
    <path d="M2 13L6 8L10 10L14 4" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="2" y1="13.5" x2="14" y2="13.5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
  </svg>
));
AreaChartIcon.displayName = 'AreaChartIcon';

export const PieChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <circle cx="8" cy="8" r="6" stroke="#3B82F6" strokeWidth="2" fill="none" />
    <path d="M8 8L8 2A6 6 0 0 1 14 8Z" fill="#F59E0B" />
    <path d="M8 8L14 8A6 6 0 0 1 8 14Z" fill="#10B981" />
    <path d="M8 8L8 14A6 6 0 0 1 2 8A6 6 0 0 1 8 2Z" fill="#3B82F6" />
  </svg>
));
PieChartIcon.displayName = 'PieChartIcon';

export const DonutChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <circle cx="8" cy="8" r="5" stroke="#3B82F6" strokeWidth="3" fill="none" />
    <path d="M8 3A5 5 0 0 1 13 8" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    <path d="M13 8A5 5 0 0 1 8 13" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
  </svg>
));
DonutChartIcon.displayName = 'DonutChartIcon';

export const ScatterPlotIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <circle cx="4" cy="11" r="1.5" fill="#3B82F6" />
    <circle cx="6" cy="6" r="1.5" fill="#10B981" />
    <circle cx="9" cy="8" r="1.8" fill="#F59E0B" />
    <circle cx="12" cy="4" r="1.5" fill="#EC4899" />
    <circle cx="13" cy="9" r="1.4" fill="#8B5CF6" />
    <line x1="2" y1="14" x2="14" y2="14" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
    <line x1="2" y1="2" x2="2" y2="14" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
  </svg>
));
ScatterPlotIcon.displayName = 'ScatterPlotIcon';

export const TreemapIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="2" width="7" height="8" rx="0.5" fill="#3B82F6" />
    <rect x="9.5" y="2" width="4.5" height="4.5" rx="0.5" fill="#10B981" />
    <rect x="9.5" y="7" width="4.5" height="3" rx="0.5" fill="#F59E0B" />
    <rect x="2" y="10.5" width="4.5" height="3.5" rx="0.5" fill="#8B5CF6" />
    <rect x="7" y="10.5" width="7" height="3.5" rx="0.5" fill="#EC4899" />
  </svg>
));
TreemapIcon.displayName = 'TreemapIcon';

export const MapIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <circle cx="8" cy="8" r="6" stroke="#3B82F6" strokeWidth="1.2" fill="none" />
    <ellipse cx="8" cy="8" rx="3" ry="6" stroke="#3B82F6" strokeWidth="1" fill="none" />
    <line x1="2" y1="8" x2="14" y2="8" stroke="#3B82F6" strokeWidth="1" />
    <circle cx="9" cy="6" r="1.5" fill="#EF4444" />
  </svg>
));
MapIcon.displayName = 'MapIcon';

export const TableIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" strokeWidth="1" fill="none" />
    <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1" />
    <line x1="2" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="1" />
    <line x1="7" y1="2" x2="7" y2="14" stroke="currentColor" strokeWidth="1" />
    <rect x="2" y="2" width="12" height="4" fill="#3B82F6" fillOpacity="0.2" />
  </svg>
));
TableIcon.displayName = 'TableIcon';

export const MatrixIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" strokeWidth="1" fill="none" />
    <rect x="2" y="2" width="4" height="4" fill="#3B82F6" fillOpacity="0.4" />
    <line x1="6" y1="2" x2="6" y2="14" stroke="currentColor" strokeWidth="1" />
    <line x1="10" y1="2" x2="10" y2="14" stroke="currentColor" strokeWidth="1" />
    <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1" />
    <line x1="2" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="1" />
  </svg>
));
MatrixIcon.displayName = 'MatrixIcon';

export const CardVisualIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="3" width="12" height="10" rx="1" stroke="currentColor" strokeWidth="1" fill="none" />
    <text x="8" y="10" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#F59E0B">123</text>
  </svg>
));
CardVisualIcon.displayName = 'CardVisualIcon';

export const GaugeVisualIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <path d="M3 11A5 5 0 0 1 13 11" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M8 11L10 7" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="8" cy="11" r="1.5" fill="#374151" />
  </svg>
));
GaugeVisualIcon.displayName = 'GaugeVisualIcon';

export const WaterfallIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="8" width="2.5" height="6" fill="#10B981" />
    <rect x="5.5" y="5" width="2.5" height="3" fill="#10B981" />
    <rect x="9" y="8" width="2.5" height="3" fill="#EF4444" />
    <rect x="12" y="2" width="2.5" height="12" fill="#3B82F6" />
  </svg>
));
WaterfallIcon.displayName = 'WaterfallIcon';

export const FunnelIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <polygon points="2,3 14,3 10,9 6,9" fill="#3B82F6" />
    <rect x="6.5" y="9" width="3" height="4" fill="#0EA5E9" />
  </svg>
));
FunnelIcon.displayName = 'FunnelIcon';

export const SlicerIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="3" width="12" height="10" rx="1" stroke="currentColor" strokeWidth="1" fill="none" />
    <polygon points="4,5 12,5 9,8 7,8" fill="#F59E0B" />
    <rect x="4" y="9.5" width="8" height="1.5" rx="0.5" fill="currentColor" fillOpacity="0.4" />
  </svg>
));
SlicerIcon.displayName = 'SlicerIcon';

export const RibbonChartIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <path d="M2 12C5 12 7 6 10 6C12 6 13 4 14 4" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
    <path d="M2 6C5 6 7 12 10 12C12 12 13 10 14 10" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
  </svg>
));
RibbonChartIcon.displayName = 'RibbonChartIcon';

export const DecompositionTreeIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <rect x="2" y="6" width="3" height="4" rx="0.5" fill="#3B82F6" />
    <line x1="5" y1="8" x2="8" y2="8" stroke="currentColor" strokeWidth="1" />
    <line x1="8" y1="4" x2="8" y2="12" stroke="currentColor" strokeWidth="1" />
    <line x1="8" y1="4" x2="11" y2="4" stroke="currentColor" strokeWidth="1" />
    <line x1="8" y1="12" x2="11" y2="12" stroke="currentColor" strokeWidth="1" />
    <rect x="11" y="2" width="3" height="4" rx="0.5" fill="#10B981" />
    <rect x="11" y="10" width="3" height="4" rx="0.5" fill="#F59E0B" />
  </svg>
));
DecompositionTreeIcon.displayName = 'DecompositionTreeIcon';

export const QAIcon = React.memo(({ size = 16, className = '', ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} {...props}>
    <path d="M3 4C3 2.9 3.9 2 5 2H11C12.1 2 13 2.9 13 4V9C13 10.1 12.1 11 11 11H6L3 14V4Z" fill="#3B82F6" fillOpacity="0.3" stroke="#3B82F6" strokeWidth="1.2" />
    <text x="8" y="8" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#3B82F6">?</text>
  </svg>
));
QAIcon.displayName = 'QAIcon';

// -------------------------------------------------------------
// Power BI Semantic Field Type Badges (∑, ABC, Date, Geo, Currency)
// -------------------------------------------------------------

export const FieldMeasureIcon = React.memo(({ size = 12, className = '' }: IconProps) => (
  <span className={`inline-flex items-center justify-center font-serif font-black text-amber-500 select-none ${className}`} style={{ fontSize: size }}>
    ∑
  </span>
));
FieldMeasureIcon.displayName = 'FieldMeasureIcon';

export const FieldTextIcon = React.memo(({ size = 10, className = '' }: IconProps) => (
  <span className={`inline-flex items-center justify-center font-mono font-bold text-sky-400 select-none ${className}`} style={{ fontSize: size }}>
    ABC
  </span>
));
FieldTextIcon.displayName = 'FieldTextIcon';

export const FieldCurrencyIcon = React.memo(({ size = 11, className = '' }: IconProps) => (
  <span className={`inline-flex items-center justify-center font-mono font-bold text-emerald-400 select-none ${className}`} style={{ fontSize: size }}>
    $
  </span>
));
FieldCurrencyIcon.displayName = 'FieldCurrencyIcon';

export const FieldDateIcon = React.memo(({ size = 12, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <rect x="2" y="3" width="12" height="11" rx="1" stroke="#8B5CF6" strokeWidth="1.2" />
    <line x1="2" y1="7" x2="14" y2="7" stroke="#8B5CF6" strokeWidth="1" />
    <line x1="5" y1="1.5" x2="5" y2="4" stroke="#8B5CF6" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="11" y1="1.5" x2="11" y2="4" stroke="#8B5CF6" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
));
FieldDateIcon.displayName = 'FieldDateIcon';

export const FieldGeoIcon = React.memo(({ size = 12, className = '' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <circle cx="8" cy="8" r="6" stroke="#06B6D4" strokeWidth="1.2" />
    <ellipse cx="8" cy="8" rx="2.5" ry="6" stroke="#06B6D4" strokeWidth="1" />
    <line x1="2" y1="8" x2="14" y2="8" stroke="#06B6D4" strokeWidth="1" />
  </svg>
));
FieldGeoIcon.displayName = 'FieldGeoIcon';

export const FieldPercentIcon = React.memo(({ size = 11, className = '' }: IconProps) => (
  <span className={`inline-flex items-center justify-center font-mono font-bold text-purple-400 select-none ${className}`} style={{ fontSize: size }}>
    %
  </span>
));
FieldPercentIcon.displayName = 'FieldPercentIcon';

// Visual Icon Resolver Map for instant, zero-recalculation lookups
export const VISUAL_ICON_COMPONENTS: Record<string, React.ComponentType<IconProps>> = {
  'bar': BarChartIcon,
  'stacked-bar': StackedBarIcon,
  'stacked-column': StackedColumnIcon,
  'clustered-bar': ClusteredBarIcon,
  '100-bar': StackedBarIcon,
  '100-col': StackedColumnIcon,
  'line': LineChartIcon,
  'area': AreaChartIcon,
  'stacked-area': AreaChartIcon,
  'line-col': BarChartIcon,
  'line-clustered': BarChartIcon,
  'ribbon': RibbonChartIcon,
  'waterfall': WaterfallIcon,
  'funnel': FunnelIcon,
  'scatter': ScatterPlotIcon,
  'pie': PieChartIcon,
  'donut': DonutChartIcon,
  'treemap': TreemapIcon,
  'map': MapIcon,
  'filled-map': MapIcon,
  'gauge': GaugeVisualIcon,
  'kpi': CardVisualIcon,
  'multi-card': CardVisualIcon,
  'kpi-indicator': CardVisualIcon,
  'slicer': SlicerIcon,
  'table': TableIcon,
  'matrix': MatrixIcon,
  'q-and-a': QAIcon,
  'decomp-tree': DecompositionTreeIcon,
};

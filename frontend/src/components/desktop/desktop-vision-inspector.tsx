'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Eye, X, Upload, AlertTriangle, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { VISUAL_ICON_COMPONENTS } from '@/components/icons/pbi-icons';
import { useDesktopStore } from '@/stores/desktop-store';

interface BoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DetectedElement {
  id: string;
  name: string;
  type: string;
  category: string;
  bounding_box: BoundingBox;
  confidence: number;
  action: string;
  description: string;
}

interface VisionResult {
  elements_detected_count: number;
  elements: DetectedElement[];
  latency_ms: number;
  is_cached: boolean;
  image_dimensions: { width: number; height: number };
  error?: string;
}

interface DesktopVisionInspectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DesktopVisionInspector({ isOpen, onClose }: DesktopVisionInspectorProps) {
  const [result, setResult] = useState<VisionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const desktopStore = useDesktopStore();

  const analyzeImage = useCallback(async (file: File) => {
    setIsAnalyzing(true);
    setResult(null);
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('confidence_threshold', '0.65');

      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiBase}/api/vision/recognize-icons`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        setResult({
          elements_detected_count: 0,
          elements: [],
          latency_ms: 0,
          is_cached: false,
          image_dimensions: { width: 0, height: 0 },
          error: errJson?.detail || `Server error ${res.status}`,
        });
        return;
      }

      const json: VisionResult = await res.json();
      setResult(json);
    } catch (err: any) {
      setResult({
        elements_detected_count: 0,
        elements: [],
        latency_ms: 0,
        is_cached: false,
        image_dimensions: { width: 0, height: 0 },
        error: err?.message || 'Failed to connect to Vision API.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith('image/')) {
        analyzeImage(file);
      }
    },
    [analyzeImage]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) analyzeImage(file);
  };

  const executeAction = (action: string) => {
    onClose();
    if (action.startsWith('add_visual_')) {
      const type = action.replace('add_visual_', '');
      desktopStore.loadSampleDashboard();
      desktopStore.addVisual(type);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-[#1e1d1c] text-[#f3f2f1] rounded-xl border border-[#3b3a39] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#3b3a39] bg-[#252423]">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 border border-amber-500/30">
              <Eye className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Vision AI — Icon & Chart Recognizer</div>
              <div className="text-[10px] text-[#a19f9d]">Upload any screenshot to detect icons, UI elements, and chart types</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {result && (
              <span className="px-2 py-0.5 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded font-mono">
                {result.latency_ms.toFixed(1)}ms {result.is_cached ? '⚡ cached' : ''}
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-[#323130] rounded text-[#a19f9d] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left: Drop Zone */}
          <div className="w-72 flex flex-col border-r border-[#3b3a39] p-4">
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed cursor-pointer transition-all min-h-48 ${
                isDragOver
                  ? 'border-amber-400 bg-amber-400/5'
                  : 'border-[#3b3a39] hover:border-amber-400/60 hover:bg-white/3'
              }`}
            >
              {isAnalyzing ? (
                <Loader2 className="h-8 w-8 text-amber-400 animate-spin" />
              ) : (
                <Upload className="h-8 w-8 text-[#8a8886]" />
              )}
              <div className="text-center">
                <p className="text-xs font-medium text-[#e1dfdd]">
                  {isAnalyzing ? 'Analyzing...' : 'Drop an image here'}
                </p>
                <p className="text-[10px] text-[#8a8886] mt-0.5">PNG, JPG, WebP</p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Preview */}
            {previewUrl && (
              <div className="mt-3 rounded-lg overflow-hidden border border-[#3b3a39] bg-[#252423]">
                <img
                  src={previewUrl}
                  alt="Uploaded"
                  className="w-full h-40 object-contain"
                />
              </div>
            )}

            {/* Summary */}
            {result && !result.error && (
              <div className="mt-3 p-3 rounded-lg bg-[#252423] border border-[#3b3a39] text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#a19f9d]">Elements found:</span>
                  <span className="text-white font-semibold">{result.elements_detected_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19f9d]">Latency:</span>
                  <span className="text-amber-400 font-mono">{result.latency_ms.toFixed(1)}ms</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19f9d]">Cache hit:</span>
                  <span className={result.is_cached ? 'text-emerald-400' : 'text-[#a19f9d]'}>
                    {result.is_cached ? 'Yes ⚡' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a19f9d]">Image:</span>
                  <span className="text-[#c8c6c4] font-mono text-[10px]">
                    {result.image_dimensions.width}×{result.image_dimensions.height}
                  </span>
                </div>
              </div>
            )}

            {result?.error && (
              <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>{result.error}</span>
              </div>
            )}
          </div>

          {/* Right: Detected Elements */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-2 border-b border-[#3b3a39] text-xs font-semibold text-[#a19f9d] bg-[#252423]">
              Detected Elements
              {result && result.elements_detected_count > 0 && (
                <span className="ml-2 px-1.5 py-0.3 text-[9px] bg-amber-500/20 text-amber-400 rounded font-mono">
                  {result.elements_detected_count}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {!result && !isAnalyzing && (
                <div className="flex flex-col items-center justify-center h-48 text-[#605e5c] text-xs text-center">
                  <Eye className="h-8 w-8 mb-3 opacity-40" />
                  <p>Upload a screenshot or image to start recognizing icons, toolbar buttons, and chart types.</p>
                  <p className="mt-1 text-[10px]">Supports Power BI Desktop, VisualIQ, and generic analytics interfaces.</p>
                </div>
              )}

              {isAnalyzing && (
                <div className="flex flex-col items-center justify-center h-48 gap-3 text-[#a19f9d] text-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
                  <span>Running OpenCV multi-scale recognition pipeline...</span>
                </div>
              )}

              {result?.elements?.map((elem) => {
                const IconComp = VISUAL_ICON_COMPONENTS[
                  elem.type.replace('_chart', '').replace('_visual', '').replace('btn_', '').replace('_plot', 'scatter')
                ];
                const confColor =
                  elem.confidence >= 0.85 ? 'text-emerald-400' :
                  elem.confidence >= 0.7 ? 'text-amber-400' : 'text-orange-400';

                return (
                  <div
                    key={elem.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-[#252423] border border-[#3b3a39] hover:border-amber-400/40 transition-colors"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1a1918] border border-[#3b3a39]">
                      {IconComp ? (
                        <IconComp size={18} />
                      ) : (
                        <span className="text-xs font-bold text-amber-400">
                          {elem.category === 'toolbar' ? '⚙' : '?'}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-white">{elem.name}</span>
                        <span className="px-1.5 py-0.2 text-[9px] bg-[#323130] text-[#a19f9d] rounded">{elem.category}</span>
                        <CheckCircle className={`h-3 w-3 ${confColor}`} />
                        <span className={`text-[10px] font-mono ${confColor}`}>{(elem.confidence * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-[10px] text-[#8a8886] mt-0.5 truncate">{elem.description}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[9px] text-[#605e5c] font-mono">
                          [{elem.bounding_box.x},{elem.bounding_box.y}] {elem.bounding_box.w}×{elem.bounding_box.h}px
                        </span>
                        {elem.action.startsWith('add_visual_') && (
                          <button
                            onClick={() => executeAction(elem.action)}
                            className="px-2 py-0.5 text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded hover:bg-amber-500/30 transition-colors font-medium"
                          >
                            Add to Canvas →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {result && result.elements_detected_count === 0 && !result.error && !isAnalyzing && (
                <div className="flex flex-col items-center justify-center h-32 text-xs text-center text-[#605e5c]">
                  <AlertTriangle className="h-5 w-5 mb-2 text-amber-500" />
                  <p>No elements detected above the confidence threshold.</p>
                  <p className="text-[10px] mt-1">Try a higher resolution screenshot or a clearer interface capture.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

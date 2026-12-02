'use client';

import React from 'react';
import {
  GitBranch,
  Key,
  Hash,
  Type,
  Calendar,
  Layers,
  Zap,
  Plus,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function DesktopModelView() {
  return (
    <div className="flex-1 flex flex-col bg-[#ebebeb] dark:bg-[#141413] select-none overflow-auto p-8 relative">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Model Toolbar */}
      <div className="flex items-center justify-between mb-6 z-10">
        <div>
          <h2 className="text-base font-bold text-[#201f1e] dark:text-[#f3f2f1] flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[#107c41]" />
            <span>Relational Model Topology</span>
          </h2>
          <p className="text-xs text-[#605e5c] dark:text-[#a19f9d]">
            Star-schema relationship diagram connecting transactional facts and dimensions
          </p>
        </div>

        <Button size="sm" onClick={() => alert('Manage Relationships dialog')} className="text-xs bg-[#107c41] hover:bg-[#0e6b37] text-white">
          <Plus className="h-3.5 w-3.5 mr-1" />
          Manage Relationships
        </Button>
      </div>

      {/* 3 Connected Table Nodes */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-start max-w-5xl mx-auto my-auto w-full">
        {/* Node 1: dim_customers */}
        <div className="bg-white dark:bg-[#1f1e1d] border border-[#d2d0ce] dark:border-[#383735] shadow-xs rounded-xs overflow-hidden">
          <div className="p-2.5 bg-[#f3f2f1] dark:bg-[#252423] border-b border-[#e1dfdd] dark:border-[#323130] flex items-center justify-between">
            <span className="font-semibold text-xs flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-blue-600" />
              demo_customers
            </span>
            <span className="text-[10px] text-[#8a8886]">1</span>
          </div>
          <div className="p-3 space-y-1.5 text-[11px] font-mono">
            <div className="flex items-center justify-between font-bold text-[#0078d4]">
              <span className="flex items-center gap-1"><Key className="h-3 w-3" /> customer_id</span>
              <span className="text-[9px] bg-blue-500/10 px-1 rounded">PK</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>name</span>
              <span className="text-[10px]">text</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>segment</span>
              <span className="text-[10px]">text</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>city / state</span>
              <span className="text-[10px]">text</span>
            </div>
            <div className="flex items-center justify-between text-[#107c41] font-semibold">
              <span>lifetime_value</span>
              <span className="text-[10px]">∑ float</span>
            </div>
          </div>
        </div>

        {/* Central Node: fact_sales */}
        <div className="bg-white dark:bg-[#1f1e1d] border-2 border-[#107c41] shadow-md rounded-xs overflow-hidden">
          <div className="p-2.5 bg-[#107c41]/10 border-b border-[#107c41]/30 flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5 text-[#107c41] dark:text-emerald-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              demo_sales (Fact)
            </span>
            <span className="text-[10px] bg-[#107c41] text-white px-1.5 py-0.5 rounded font-bold font-mono">*</span>
          </div>
          <div className="p-3 space-y-1.5 text-[11px] font-mono">
            <div className="flex items-center justify-between font-bold text-[#201f1e] dark:text-white">
              <span className="flex items-center gap-1"><Key className="h-3 w-3" /> order_id</span>
              <span className="text-[9px] bg-black/10 dark:bg-white/10 px-1 rounded">PK</span>
            </div>
            <div className="flex items-center justify-between font-bold text-blue-600 dark:text-blue-400">
              <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> customer_id</span>
              <span className="text-[9px]">FK (1 : *)</span>
            </div>
            <div className="flex items-center justify-between font-bold text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> product_id</span>
              <span className="text-[9px]">FK (1 : *)</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> order_date</span>
              <span className="text-[10px]">date</span>
            </div>
            <div className="flex items-center justify-between text-[#107c41] font-semibold border-t pt-1.5">
              <span>revenue (∑)</span>
              <span className="text-[10px]">$ float</span>
            </div>
            <div className="flex items-center justify-between text-[#107c41] font-semibold">
              <span>profit (∑)</span>
              <span className="text-[10px]">$ float</span>
            </div>
          </div>
        </div>

        {/* Node 3: dim_products */}
        <div className="bg-white dark:bg-[#1f1e1d] border border-[#d2d0ce] dark:border-[#383735] shadow-xs rounded-xs overflow-hidden">
          <div className="p-2.5 bg-[#f3f2f1] dark:bg-[#252423] border-b border-[#e1dfdd] dark:border-[#323130] flex items-center justify-between">
            <span className="font-semibold text-xs flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-emerald-600" />
              demo_products
            </span>
            <span className="text-[10px] text-[#8a8886]">1</span>
          </div>
          <div className="p-3 space-y-1.5 text-[11px] font-mono">
            <div className="flex items-center justify-between font-bold text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-1"><Key className="h-3 w-3" /> product_id</span>
              <span className="text-[9px] bg-emerald-500/10 px-1 rounded">PK</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>product_name</span>
              <span className="text-[10px]">text</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>category / sub_cat</span>
              <span className="text-[10px]">text</span>
            </div>
            <div className="flex items-center justify-between text-[#107c41] font-semibold">
              <span>unit_price / cost</span>
              <span className="text-[10px]">∑ float</span>
            </div>
            <div className="flex items-center justify-between text-[#605e5c] dark:text-[#a19f9d]">
              <span>stock_quantity</span>
              <span className="text-[10px]">int</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

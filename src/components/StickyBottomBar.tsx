"use client";

import React from "react";
import { Plus, Share2 } from "lucide-react";
import { MenuCostSummary } from "@/types/hpp";
import { formatRupiah } from "@/lib/calculations";

interface StickyBottomBarProps {
  totals: MenuCostSummary;
  yieldCount: number;
  yieldUnit: string;
  onAddIngredient: () => void;
  onOpenExport: () => void;
}

export function StickyBottomBar({
  totals,
  yieldCount,
  yieldUnit,
  onAddIngredient,
  onOpenExport,
}: StickyBottomBarProps) {
  const unitLabel = yieldUnit.trim() || "porsi";

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-stone-200/90 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(28,25,23,0.06)]">
      <div className="mx-auto w-full max-w-3xl px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2.5">
          {/* Left: Total HPP */}
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-stone-500">
              Total HPP
              {yieldCount > 0 && totals.hppPerUnit > 0
                ? ` • ${formatRupiah(totals.hppPerUnit)}/${unitLabel}`
                : ""}
            </span>
            <span className="block truncate text-lg font-extrabold text-stone-900 tabular-nums leading-tight">
              {formatRupiah(totals.totalHpp)}
            </span>
          </div>

          {/* Right: Share/Export + "+ Bahan" */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenExport}
              aria-label="Export PDF atau Share ke WhatsApp"
              className="flex h-11 items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-xs font-bold text-stone-800 hover:bg-stone-100 active:scale-95 transition-all"
            >
              <Share2 className="h-4 w-4 text-emerald-600" />
              <span>PDF / Share</span>
            </button>

            <button
              type="button"
              onClick={onAddIngredient}
              className="flex h-11 items-center gap-1 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white shadow-sm shadow-amber-600/25 hover:bg-amber-700 active:scale-95 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Bahan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

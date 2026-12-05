"use client";

import React from "react";
import { MenuCostSummary, MenuRecipe } from "@/types/hpp";
import { formatQty, formatRupiah } from "@/lib/calculations";
import { DecimalInput, RupiahInput } from "./FormattedInputs";

interface CostSummaryCardProps {
  menu: MenuRecipe;
  totals: MenuCostSummary;
  onChangeExtraCost: (value: number) => void;
  onChangeYieldCount: (value: number) => void;
  onChangeYieldUnit: (value: string) => void;
}

const YIELD_UNIT_PRESETS = ["porsi", "toples", "pcs", "box"];

export function CostSummaryCard({
  menu,
  totals,
  onChangeExtraCost,
  onChangeYieldCount,
  onChangeYieldUnit,
}: CostSummaryCardProps) {
  const unitLabel = menu.yield_unit.trim() || "porsi";

  return (
    <section
      aria-label="Ringkasan Biaya dan Simulasi Porsi"
      className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(28,25,23,0.04)]"
    >
      <h2 className="text-sm font-bold text-stone-900 mb-3">
        Ringkasan Biaya &amp; Simulasi Porsi
      </h2>

      {/* Subtotal Bahan */}
      <div className="flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 mb-3">
        <span className="text-xs font-medium text-stone-600">
          Total Modal Bahan ({menu.ingredients.length} bahan)
        </span>
        <span className="text-sm font-bold text-stone-900 tabular-nums">
          {formatRupiah(totals.subtotalIngredients)}
        </span>
      </div>

      {/* Biaya Tambahan (Opsional) */}
      <div className="mb-3.5">
        <div className="flex items-baseline justify-between mb-1">
          <label className="text-xs font-medium text-stone-600">
            Biaya Tambahan / Operasional
          </label>
          <span className="text-[11px] text-stone-400">
            gas, listrik, toples, stiker
          </span>
        </div>
        <RupiahInput
          value={menu.extra_cost}
          onChange={onChangeExtraCost}
          placeholder="0 (opsional)"
          ariaLabel="Biaya tambahan operasional"
        />
      </div>

      {/* Estimasi Hasil Jadi (Yield) */}
      <div className="mb-4">
        <div className="flex items-baseline justify-between mb-1">
          <label className="text-xs font-medium text-stone-600">
            Estimasi Hasil Jadi (Yield)
          </label>
          <span className="text-[11px] text-stone-400">opsional</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <DecimalInput
            value={menu.yield_count}
            onChange={onChangeYieldCount}
            placeholder="cth: 4"
            ariaLabel="Jumlah hasil jadi"
          />
          <input
            type="text"
            value={menu.yield_unit}
            onChange={(e) => onChangeYieldUnit(e.target.value)}
            placeholder="porsi / toples"
            aria-label="Satuan hasil jadi"
            className="w-full min-w-0 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5 text-sm font-semibold text-stone-900 placeholder:font-normal placeholder:text-stone-300 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        {/* Quick yield unit chips */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {YIELD_UNIT_PRESETS.map((preset) => {
            const active = menu.yield_unit.toLowerCase() === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeYieldUnit(preset)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                    : "bg-stone-100 text-stone-600 border border-transparent hover:bg-stone-200/70"
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Final Total & HPP per Unit Highlight */}
      <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50/60 border border-emerald-200/80 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-900">
            Total Modal (HPP)
          </span>
          <span className="text-base font-extrabold text-emerald-800 tabular-nums">
            {formatRupiah(totals.totalHpp)}
          </span>
        </div>

        <div className="border-t border-emerald-200/70 pt-2 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-900 block">
              HPP per {unitLabel}
            </span>
            {menu.yield_count > 0 ? (
              <span className="text-[11px] text-emerald-700/80">
                Untuk {formatQty(menu.yield_count)} {unitLabel}
              </span>
            ) : (
              <span className="text-[11px] text-emerald-700/70">
                Isi hasil jadi &gt; 0
              </span>
            )}
          </div>
          <span className="text-lg font-extrabold text-emerald-700 tabular-nums">
            {formatRupiah(totals.hppPerUnit)}
          </span>
        </div>
      </div>
    </section>
  );
}

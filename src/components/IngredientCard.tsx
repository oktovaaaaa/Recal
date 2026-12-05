"use client";

import React from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { INGREDIENT_UNITS, Ingredient, IngredientUnit } from "@/types/hpp";
import { calcIngredientCost, formatRupiah } from "@/lib/calculations";
import { DecimalInput, RupiahInput } from "./FormattedInputs";

interface IngredientCardProps {
  index: number;
  ingredient: Ingredient;
  onChange: (updated: Ingredient) => void;
  onDelete: (id: string) => void;
}

export function IngredientCard({
  index,
  ingredient,
  onChange,
  onDelete,
}: IngredientCardProps) {
  const usedCost = calcIngredientCost(
    ingredient.buy_price,
    ingredient.package_qty,
    ingredient.recipe_qty
  );

  const needsPackageQtyWarning =
    ingredient.buy_price > 0 &&
    ingredient.recipe_qty > 0 &&
    ingredient.package_qty <= 0;

  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition-shadow focus-within:border-amber-300 focus-within:shadow-[0_4px_12px_rgba(217,119,6,0.08)]">
      {/* Top Row: Index + Nama Bahan + Delete */}
      <div className="flex items-center gap-2 mb-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-800 tabular-nums">
          {index + 1}
        </span>
        <input
          type="text"
          value={ingredient.name}
          onChange={(e) => onChange({ ...ingredient, name: e.target.value })}
          placeholder="Nama bahan (cth: Mentega Wijsman)"
          aria-label={`Nama bahan ${index + 1}`}
          className="min-w-0 flex-1 rounded-lg border border-transparent bg-stone-50/80 px-2.5 py-1.5 text-sm font-semibold text-stone-900 placeholder:font-normal placeholder:text-stone-400 focus:border-amber-400 focus:bg-white focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onDelete(ingredient.id)}
          aria-label={`Hapus bahan ${ingredient.name || index + 1}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600 active:scale-95 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* 2-Column Grid: Row 1 (Harga & Berat Kemasan), Row 2 (Takaran & Satuan) */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-medium text-stone-500">
            Harga Beli Kemasan
          </label>
          <RupiahInput
            value={ingredient.buy_price}
            onChange={(buy_price) => onChange({ ...ingredient, buy_price })}
            placeholder="40.000"
            ariaLabel={`Harga beli ${ingredient.name || `bahan ${index + 1}`}`}
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-medium text-stone-500">
            Berat / Isi Kemasan
          </label>
          <DecimalInput
            value={ingredient.package_qty}
            onChange={(package_qty) => onChange({ ...ingredient, package_qty })}
            placeholder="1.000"
            suffix={ingredient.unit}
            ariaLabel={`Berat kemasan ${ingredient.name || `bahan ${index + 1}`}`}
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-medium text-stone-500">
            Takaran Resep
          </label>
          <DecimalInput
            value={ingredient.recipe_qty}
            onChange={(recipe_qty) => onChange({ ...ingredient, recipe_qty })}
            placeholder="350"
            suffix={ingredient.unit}
            ariaLabel={`Takaran resep ${ingredient.name || `bahan ${index + 1}`}`}
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-[11px] font-medium text-stone-500">
            Satuan
          </label>
          <div className="relative">
            <select
              value={ingredient.unit}
              onChange={(e) =>
                onChange({
                  ...ingredient,
                  unit: e.target.value as IngredientUnit,
                })
              }
              aria-label={`Satuan ${ingredient.name || `bahan ${index + 1}`}`}
              className="w-full appearance-none rounded-xl border border-stone-200 bg-stone-50/70 pl-3 pr-8 py-2.5 text-sm font-semibold text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            >
              {INGREDIENT_UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          </div>
        </div>
      </div>

      {/* Card Footer: Auto-calculated Biaya Terpakai */}
      <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
        <span className="text-xs font-medium text-stone-500">
          Biaya Terpakai
          {needsPackageQtyWarning ? (
            <span className="ml-1.5 text-[11px] text-amber-600">
              (Isi berat kemasan &gt; 0)
            </span>
          ) : null}
        </span>
        <span
          className={`text-sm font-bold tabular-nums ${
            usedCost > 0 ? "text-emerald-700" : "text-stone-400"
          }`}
        >
          {formatRupiah(usedCost)}
        </span>
      </div>
    </div>
  );
}

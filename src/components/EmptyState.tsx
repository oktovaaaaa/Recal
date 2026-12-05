"use client";

import React from "react";
import { Calculator, Plus } from "lucide-react";

interface EmptyStateProps {
  onCreateFirstMenu: () => void;
}

export function EmptyState({ onCreateFirstMenu }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-amber-700 shadow-inner">
        <Calculator className="h-10 w-10" />
      </div>

      <h2 className="text-xl font-extrabold text-stone-900 mb-2">
        Belum Ada Resep Tersimpan
      </h2>
      <p className="max-w-xs text-sm leading-relaxed text-stone-500 mb-7">
        Hitung modal bahan baku (HPP) resep kue atau jualanmu dengan akurat.
        Semua data tersimpan otomatis di browser tanpa perlu login.
      </p>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <button
          type="button"
          onClick={onCreateFirstMenu}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-600 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-amber-600/25 hover:bg-amber-700 active:scale-[0.98] transition-all"
        >
          <Plus className="h-5 w-5" />
          <span>Buat Menu Pertama</span>
        </button>
      </div>
    </div>
  );
}

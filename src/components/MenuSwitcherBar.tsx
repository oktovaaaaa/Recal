"use client";

import React from "react";
import Image from "next/image";
import { Plus, Settings } from "lucide-react";
import { MenuRecipe } from "@/types/hpp";

interface MenuSwitcherBarProps {
  menus: MenuRecipe[];
  activeMenuId: string | null;
  onSelectMenu: (id: string) => void;
  onOpenCreateMenu: () => void;
  onOpenSettings: () => void;
}

export function MenuSwitcherBar({
  menus,
  activeMenuId,
  onSelectMenu,
  onOpenCreateMenu,
  onOpenSettings,
}: MenuSwitcherBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#fbf9f6]/95 backdrop-blur-md">
      {/* Top Brand Row */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6 pt-3 pb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Image
            src="/logo.png"
            alt="Logo HitungResep"
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-xl shadow-sm shadow-amber-600/20 object-cover"
          />
          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight text-stone-900 leading-tight truncate">
              HitungResep
            </h1>
            <p className="text-[11px] font-medium text-stone-500 leading-tight">
              Kalkulator HPP
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Pengaturan & Reset Data"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 active:scale-95 transition-all"
        >
          <Settings className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Horizontal Scrollable Menu Switcher Pills */}
      {menus.length > 0 ? (
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2 overflow-x-auto no-scrollbar px-4 sm:px-6 pb-2.5 pt-1">
          {menus.map((menu) => {
            const isActive = menu.id === activeMenuId;
            return (
              <button
                key={menu.id}
                type="button"
                onClick={() => onSelectMenu(menu.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                  isActive
                    ? "bg-stone-900 text-white shadow-sm"
                    : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300"
                }`}
              >
                {menu.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenCreateMenu}
            className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-amber-400 bg-amber-50/80 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 active:scale-95 transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
        </div>
      ) : null}
    </header>
  );
}

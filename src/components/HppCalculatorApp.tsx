"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pencil, Plus, Share2, Trash2 } from "lucide-react";
import { AppStorageData, Ingredient, MenuRecipe } from "@/types/hpp";
import { calcMenuTotals } from "@/lib/calculations";
import {
  clearAllStorageData,
  createEmptyAppData,
  createEmptyIngredient,
  createNewMenu,
  loadStorageData,
  saveStorageData,
} from "@/lib/storage";
import { MenuSwitcherBar } from "./MenuSwitcherBar";
import { IngredientCard } from "./IngredientCard";
import { CostSummaryCard } from "./CostSummaryCard";
import { StickyBottomBar } from "./StickyBottomBar";
import { EmptyState } from "./EmptyState";
import { ExportBottomSheet } from "./ExportBottomSheet";
import {
  ConfirmDeleteMenuModal,
  ConfirmResetAllModal,
  MenuNameModal,
  SettingsModal,
} from "./Modals";
import { Toast, ToastState } from "./Toast";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function HppCalculatorApp() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="flex min-h-dvh w-full flex-col bg-[#fbf9f6]">
        <header className="border-b border-stone-200/80 bg-[#fbf9f6] px-4 pt-3 pb-3">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
            <div className="h-9 w-40 animate-pulse rounded-xl bg-stone-200/70" />
            <div className="h-9 w-9 animate-pulse rounded-xl bg-stone-200/70" />
          </div>
        </header>
        <div className="mx-auto w-full max-w-6xl flex-1 p-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-3">
            <div className="h-20 animate-pulse rounded-2xl bg-stone-200/60" />
            <div className="h-44 animate-pulse rounded-2xl bg-stone-200/60" />
          </div>
          <div className="lg:col-span-4">
            <div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />
          </div>
        </div>
      </div>
    );
  }

  return <HppCalculatorClient />;
}

function HppCalculatorClient() {
  const [appData, setAppData] = useState<AppStorageData>(() => loadStorageData());

  // Modals & Bottom Sheets
  const [nameModal, setNameModal] = useState<{
    mode: "create" | "rename";
    menuId?: string;
    initialName: string;
  } | null>(null);
  const [deleteMenuTarget, setDeleteMenuTarget] = useState<MenuRecipe | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ingredientsEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-save every change to localStorage
  useEffect(() => {
    saveStorageData(appData);
  }, [appData]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (
    message: string,
    options?: {
      durationMs?: number;
      undoLabel?: string;
      onUndo?: () => void;
      whatsappUrl?: string;
    }
  ) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = Date.now();
    setToast({
      id,
      message,
      undoLabel: options?.undoLabel,
      onUndo: options?.onUndo,
      whatsappUrl: options?.whatsappUrl,
    });
    const duration = options?.durationMs ?? 3000;
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, duration);
  };

  const activeMenu =
    appData.menus.find((m) => m.id === appData.active_menu_id) ??
    appData.menus[0] ??
    null;

  const updateActiveMenu = (updater: (menu: MenuRecipe) => MenuRecipe) => {
    if (!activeMenu) return;
    setAppData((prev) => ({
      ...prev,
      menus: prev.menus.map((m) =>
        m.id === activeMenu.id
          ? { ...updater(m), updated_at: new Date().toISOString() }
          : m
      ),
    }));
  };

  // Menu CRUD
  const handleCreateMenu = (name: string) => {
    const newMenu = createNewMenu(name, true);
    setAppData((prev) => ({
      ...prev,
      active_menu_id: newMenu.id,
      menus: [...prev.menus, newMenu],
    }));
    setNameModal(null);
    showToast(`Menu "${newMenu.name}" ditambahkan`);
  };

  const handleRenameMenu = (name: string) => {
    if (!nameModal?.menuId) return;
    setAppData((prev) => ({
      ...prev,
      menus: prev.menus.map((m) =>
        m.id === nameModal.menuId
          ? { ...m, name, updated_at: new Date().toISOString() }
          : m
      ),
    }));
    setNameModal(null);
    showToast(`Nama menu diubah menjadi "${name}"`);
  };

  const handleDeleteMenuConfirm = () => {
    if (!deleteMenuTarget) return;
    const deletedName = deleteMenuTarget.name;
    setAppData((prev) => {
      const remaining = prev.menus.filter((m) => m.id !== deleteMenuTarget.id);
      const nextActiveId =
        prev.active_menu_id === deleteMenuTarget.id
          ? remaining[0]?.id ?? null
          : prev.active_menu_id;
      return {
        ...prev,
        active_menu_id: nextActiveId,
        menus: remaining,
      };
    });
    setDeleteMenuTarget(null);
    showToast(`Menu "${deletedName}" dihapus`);
  };

  const handleResetAllConfirm = () => {
    clearAllStorageData();
    setAppData(createEmptyAppData());
    setIsConfirmResetOpen(false);
    setIsSettingsOpen(false);
    showToast("Semua data berhasil dihapus");
  };

  // Ingredient CRUD
  const handleAddIngredient = () => {
    if (!activeMenu) return;
    const newIng = createEmptyIngredient();
    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: [...menu.ingredients, newIng],
    }));
    requestAnimationFrame(() => {
      ingredientsEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  };

  const handleUpdateIngredient = (updated: Ingredient) => {
    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: menu.ingredients.map((ing) =>
        ing.id === updated.id ? updated : ing
      ),
    }));
  };

  const handleDeleteIngredient = (ingredientId: string) => {
    if (!activeMenu) return;
    const targetMenuId = activeMenu.id;
    const removedIndex = activeMenu.ingredients.findIndex(
      (i) => i.id === ingredientId
    );
    if (removedIndex === -1) return;
    const removedItem = activeMenu.ingredients[removedIndex];

    updateActiveMenu((menu) => ({
      ...menu,
      ingredients: menu.ingredients.filter((ing) => ing.id !== ingredientId),
    }));

    showToast(
      `Bahan "${removedItem.name.trim() || `#${removedIndex + 1}`}" dihapus`,
      {
        durationMs: 3000,
        undoLabel: "Undo",
        onUndo: () => {
          setAppData((prev) => ({
            ...prev,
            menus: prev.menus.map((m) => {
              if (m.id !== targetMenuId) return m;
              if (m.ingredients.some((i) => i.id === removedItem.id)) return m;
              const nextIngredients = [...m.ingredients];
              const insertAt = Math.min(removedIndex, nextIngredients.length);
              nextIngredients.splice(insertAt, 0, removedItem);
              return {
                ...m,
                ingredients: nextIngredients,
                updated_at: new Date().toISOString(),
              };
            }),
          }));
        },
      }
    );
  };

  const totals = activeMenu ? calcMenuTotals(activeMenu) : null;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#fbf9f6] overflow-x-hidden">
      <MenuSwitcherBar
        menus={appData.menus}
        activeMenuId={activeMenu?.id ?? null}
        onSelectMenu={(id) =>
          setAppData((prev) => ({ ...prev, active_menu_id: id }))
        }
        onOpenCreateMenu={() =>
          setNameModal({ mode: "create", initialName: "" })
        }
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {!activeMenu || !totals ? (
        <EmptyState
          onCreateFirstMenu={() =>
            setNameModal({ mode: "create", initialName: "" })
          }
        />
      ) : (
        <>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 pt-4 pb-28 lg:pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Kolom Kiri (Desktop) / Atas (Mobile): Menu Aktif & Daftar Bahan */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-3.5 min-w-0">
                {/* Active Menu Header Card */}
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/90 to-orange-50/50 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold text-amber-700/90">
                      Menu Aktif
                    </span>
                    <h2 className="truncate text-base sm:text-lg font-extrabold text-stone-900">
                      {activeMenu.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setNameModal({
                          mode: "rename",
                          menuId: activeMenu.id,
                          initialName: activeMenu.name,
                        })
                      }
                      aria-label="Ubah nama menu"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-200 bg-white text-stone-700 hover:bg-amber-100/60 active:scale-95 transition-all"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteMenuTarget(activeMenu)}
                      aria-label="Hapus menu ini"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 active:scale-95 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Section Title: Daftar Bahan */}
                <div className="flex items-center justify-between px-0.5 pt-1">
                  <h3 className="text-xs font-bold text-stone-600">
                    Daftar Bahan Baku ({activeMenu.ingredients.length})
                  </h3>
                  <span className="text-[11px] text-stone-400">
                    Samakan satuan per baris
                  </span>
                </div>

                {/* Ingredient Cards */}
                {activeMenu.ingredients.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-8 text-center">
                    <p className="text-xs font-medium text-stone-500 mb-3">
                      Belum ada bahan pada menu ini.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddIngredient}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tambah Bahan Pertama</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {activeMenu.ingredients.map((ing, idx) => (
                      <IngredientCard
                        key={ing.id}
                        index={idx}
                        ingredient={ing}
                        onChange={handleUpdateIngredient}
                        onDelete={handleDeleteIngredient}
                      />
                    ))}
                    <div ref={ingredientsEndRef} className="md:col-span-2" />
                  </div>
                )}

                {/* Tombol Tambah Bahan inline khusus Desktop */}
                {activeMenu.ingredients.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="hidden lg:flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-amber-400 bg-amber-50/70 py-3 text-xs font-bold text-amber-800 hover:bg-amber-100/80 active:scale-[0.99] transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Bahan</span>
                  </button>
                ) : null}
              </div>

              {/* Kolom Kanan (Desktop Sticky) / Bawah (Mobile): Ringkasan Biaya & Aksi */}
              <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-32 space-y-3.5 min-w-0">
                <CostSummaryCard
                  menu={activeMenu}
                  totals={totals}
                  onChangeExtraCost={(extra_cost) =>
                    updateActiveMenu((menu) => ({ ...menu, extra_cost }))
                  }
                  onChangeYieldCount={(yield_count) =>
                    updateActiveMenu((menu) => ({ ...menu, yield_count }))
                  }
                  onChangeYieldUnit={(yield_unit) =>
                    updateActiveMenu((menu) => ({ ...menu, yield_unit }))
                  }
                />

                {/* Aksi Cepat Desktop */}
                <div className="hidden lg:grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white shadow-sm shadow-amber-600/20 hover:bg-amber-700 active:scale-[0.98] transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Bahan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExportOpen(true)}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-xs font-bold text-stone-800 shadow-sm hover:bg-stone-50 active:scale-[0.98] transition-all"
                  >
                    <Share2 className="h-4 w-4 text-emerald-600" />
                    <span>PDF / Share</span>
                  </button>
                </div>
              </div>
            </div>
          </main>

          <StickyBottomBar
            totals={totals}
            yieldCount={activeMenu.yield_count}
            yieldUnit={activeMenu.yield_unit}
            onAddIngredient={handleAddIngredient}
            onOpenExport={() => setIsExportOpen(true)}
          />
        </>
      )}

      {/* Modals & Bottom Sheets */}
      {nameModal ? (
        <MenuNameModal
          key={`${nameModal.mode}-${nameModal.menuId ?? "new"}`}
          isOpen={true}
          mode={nameModal.mode}
          initialName={nameModal.initialName}
          onClose={() => setNameModal(null)}
          onSubmit={
            nameModal.mode === "create" ? handleCreateMenu : handleRenameMenu
          }
        />
      ) : null}

      <ConfirmDeleteMenuModal
        isOpen={Boolean(deleteMenuTarget)}
        menuName={deleteMenuTarget?.name ?? ""}
        onClose={() => setDeleteMenuTarget(null)}
        onConfirm={handleDeleteMenuConfirm}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        menuCount={appData.menus.length}
        onClose={() => setIsSettingsOpen(false)}
        onRequestResetAll={() => setIsConfirmResetOpen(true)}
      />

      <ConfirmResetAllModal
        isOpen={isConfirmResetOpen}
        onClose={() => setIsConfirmResetOpen(false)}
        onConfirm={handleResetAllConfirm}
      />

      {activeMenu ? (
        <ExportBottomSheet
          isOpen={isExportOpen}
          menu={activeMenu}
          onClose={() => setIsExportOpen(false)}
          onNotify={(message, whatsappUrl) =>
            showToast(message, {
              durationMs: whatsappUrl ? 6000 : 3000,
              whatsappUrl,
            })
          }
        />
      ) : null}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

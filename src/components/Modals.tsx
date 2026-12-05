"use client";

import React, { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

interface MenuNameModalProps {
  isOpen: boolean;
  mode: "create" | "rename";
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export function MenuNameModal({
  isOpen,
  mode,
  initialName = "",
  onClose,
  onSubmit,
}: MenuNameModalProps) {
  const [name, setName] = useState(initialName);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-stone-900">
            {mode === "create" ? "Buat Menu Baru" : "Ubah Nama Menu"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="mb-1.5 block text-xs font-medium text-stone-600">
            Nama Menu / Resep
          </label>
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masukkan nama menu / resep"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm font-semibold text-stone-900 placeholder:font-normal placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />

          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-stone-200 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 rounded-xl bg-amber-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700 disabled:opacity-40"
            >
              {mode === "create" ? "Tambah Menu" : "Simpan Nama"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmDeleteMenuModalProps {
  isOpen: boolean;
  menuName: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteMenuModal({
  isOpen,
  menuName,
  onClose,
  onConfirm,
}: ConfirmDeleteMenuModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <Trash2 className="h-5 w-5" />
        </div>
        <h3 className="text-base font-extrabold text-stone-900">
          Hapus Menu &ldquo;{menuName}&rdquo;?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
          Semua bahan dan perhitungan HPP pada menu ini akan dihapus dari
          perangkat Anda.
        </p>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-stone-200 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  isOpen: boolean;
  menuCount: number;
  onClose: () => void;
  onRequestResetAll: () => void;
}

export function SettingsModal({
  isOpen,
  menuCount,
  onClose,
  onRequestResetAll,
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-stone-900">
            Pengaturan &amp; Data
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3.5 mb-4 text-xs text-stone-600 space-y-1">
          <div className="flex justify-between">
            <span>Aplikasi</span>
            <span className="font-bold text-stone-900">HitungResep v1.1</span>
          </div>
          <div className="flex justify-between">
            <span>Penyimpanan</span>
            <span className="font-semibold text-emerald-700">
              Lokal Browser
            </span>
          </div>
          <div className="flex justify-between">
            <span>Menu Tersimpan</span>
            <span className="font-bold text-stone-900">{menuCount} menu</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onRequestResetAll}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-red-700 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            <span>Hapus Semua Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmResetAllModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmResetAllModal({
  isOpen,
  onClose,
  onConfirm,
}: ConfirmResetAllModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h3 className="text-base font-extrabold text-stone-900">
          Hapus Semua Data Permanen?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
          Tindakan ini akan mengosongkan seluruh menu resep dan rincian bahan
          dari penyimpanan browser (<code className="text-[11px]">localStorage</code>).
          Data yang sudah dihapus tidak dapat dikembalikan.
        </p>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-stone-200 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-700"
          >
            Hapus Semua
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Copy,
  FileDown,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import { MenuRecipe } from "@/types/hpp";
import {
  buildWhatsAppSummaryText,
  downloadPdfOnly,
  sharePdfToWhatsApp,
} from "@/lib/pdfExport";

interface ExportBottomSheetProps {
  isOpen: boolean;
  menu: MenuRecipe;
  onClose: () => void;
  onNotify: (message: string, whatsappUrl?: string) => void;
}

export function ExportBottomSheet({
  isOpen,
  menu,
  onClose,
  onNotify,
}: ExportBottomSheetProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [fallbackState, setFallbackState] = useState<{
    fileName: string;
    whatsappUrl: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setFallbackState(null);
    onClose();
  };

  const handleShareWhatsApp = async () => {
    setIsGenerating(true);
    try {
      const result = await sharePdfToWhatsApp(menu);
      if (result.status === "shared") {
        onNotify(`PDF ${result.fileName} siap dibagikan!`);
        handleClose();
      } else if (result.status === "cancelled") {
        // User dismissed native share sheet cleanly
      } else {
        setFallbackState({
          fileName: result.fileName,
          whatsappUrl: result.whatsappUrl,
        });
        onNotify(
          `PDF ${result.fileName} terunduh! Kirim ringkasan & lampirkan file.`,
          result.whatsappUrl
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadOnly = () => {
    const fileName = downloadPdfOnly(menu);
    onNotify(`PDF ${fileName} berhasil diunduh`);
    handleClose();
  };

  const handleCopyText = async () => {
    const text = buildWhatsAppSummaryText(menu, false);
    try {
      await navigator.clipboard.writeText(text);
      onNotify("Ringkasan HPP disalin ke clipboard");
      handleClose();
    } catch {
      onNotify("Gagal menyalin teks. Gunakan fitur bagikan WhatsApp.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/45 backdrop-blur-[1px]"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-stone-200" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-stone-900">
              Export &amp; Bagikan HPP
            </h3>
            <p className="text-xs text-stone-500 truncate mt-0.5">
              Menu: <span className="font-semibold text-stone-700">{menu.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop / Fallback Guidance Banner after auto-download */}
        {fallbackState ? (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-emerald-950">
                  File {fallbackState.fileName} sudah terunduh!
                </p>
                <p className="text-[11px] text-emerald-800 mt-1 leading-relaxed">
                  Browser perangkat ini tidak mendukung lampiran file otomatis.
                  Ketuk tombol di bawah untuk kirim ringkasan ke WhatsApp, lalu
                  lampirkan file PDF yang baru terunduh.
                </p>
                <a
                  href={fallbackState.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                >
                  <Send className="h-4 w-4" />
                  <span>Kirim Ringkasan Teks ke WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        ) : null}

        {/* 3 Clear Options */}
        <div className="space-y-2.5">
          {/* 1. Kirim PDF ke WhatsApp */}
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleShareWhatsApp}
            className="flex w-full items-center gap-3.5 rounded-2xl bg-emerald-600 px-4 py-3.5 text-left text-white shadow-sm shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.99] transition-all disabled:opacity-60"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                {isGenerating ? "Membuat PDF..." : "Kirim PDF ke WhatsApp"}
              </span>
              <span className="block text-[11px] text-emerald-100">
                Share langsung di HP, atau unduh + link WA di desktop
              </span>
            </div>
          </button>

          {/* 2. Download PDF saja */}
          <button
            type="button"
            onClick={handleDownloadOnly}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-3 text-left hover:bg-stone-100 active:scale-[0.99] transition-all"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <FileDown className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-stone-900">
                Download PDF saja
              </span>
              <span className="block text-[11px] text-stone-500">
                Simpan dokumen rincian HPP ke perangkat
              </span>
            </div>
          </button>

          {/* 3. Salin Ringkasan Teks */}
          <button
            type="button"
            onClick={handleCopyText}
            className="flex w-full items-center gap-3.5 rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-3 text-left hover:bg-stone-100 active:scale-[0.99] transition-all"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-200/80 text-stone-700">
              <Copy className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-stone-900">
                Salin Ringkasan Teks
              </span>
              <span className="block text-[11px] text-stone-500">
                Salin rincian modal siap tempel ke chat WhatsApp
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

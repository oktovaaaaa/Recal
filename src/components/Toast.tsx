"use client";

import React from "react";
import { RotateCcw, X } from "lucide-react";

export interface ToastState {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
  whatsappUrl?: string;
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-20 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className="w-full max-w-sm pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl bg-stone-900 px-4 py-3 text-xs font-medium text-white shadow-xl animate-slide-up">
        <span className="leading-snug flex-1">{toast.message}</span>

        <div className="flex items-center gap-2 shrink-0">
          {toast.onUndo ? (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className="flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-400 active:scale-95 transition-all"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{toast.undoLabel || "Undo"}</span>
            </button>
          ) : null}

          {toast.whatsappUrl ? (
            <a
              href={toast.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-400 transition-colors"
            >
              Buka WA
            </a>
          ) : null}

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup notifikasi"
            className="text-stone-400 hover:text-white p-0.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from "lucide-react";

export type ToastTone = "success" | "warning" | "danger" | "info";

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: ToastTone;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success: "border-emerald-500/60 bg-slate-900/95 text-emerald-300",
  warning: "border-amber-500/60 bg-slate-900/95 text-amber-300",
  danger: "border-red-500/60 bg-slate-900/95 text-red-300",
  info: "border-[#00A3E0]/60 bg-slate-900/95 text-cyan-300",
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "success":
      return <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />;
    case "warning":
      return <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />;
    case "danger":
      return <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />;
    default:
      return <Info className="w-4 h-4 mt-0.5 shrink-0" />;
  }
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-[calc(100vw-2.5rem)] sm:w-96 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl backdrop-blur-md flex items-start gap-3 transition-all duration-200 ${TONE_STYLES[toast.tone]}`}
        >
          <ToastIcon tone={toast.tone} />
          <div className="flex-1 text-xs leading-relaxed">
            <div className="font-semibold text-white">{toast.title}</div>
            <div className="text-slate-300 mt-0.5">{toast.message}</div>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

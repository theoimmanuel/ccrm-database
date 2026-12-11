"use client";

import { BookOpen, X } from "lucide-react";
import { useEffect } from "react";

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

const GLOSSARY_ITEMS = [
  {
    term: "CRBDD (Counterparty Risk-Based Due Diligence)",
    desc: "Uji tuntas mitra berbasis risiko menggunakan pembobotan Fuzzy AHP pada 6 domain: Legal, UBO/PEP, Finansial, Reputasi, Operasional, dan ESG/HSSE.",
  },
  {
    term: "ICRAM v2.0 (Integrated Contract Risk Assessment & Mitigation)",
    desc: "Penilaian risiko kontraktual (15 aspek) yang menarik skor CRBDD sebagai probabilitas awal (inherent) dan menghitung target sisa risiko (residual) setelah mitigasi.",
  },
  {
    term: "UBO / PEP",
    desc: "Ultimate Beneficial Owner (Pemilik Manfaat Akhir) dan Politically Exposed Person (pejabat atau pihak terafiliasi politik yang memerlukan uji tuntas lanjutan).",
  },
  {
    term: "No Double-Counting Rule",
    desc: "Aturan tata kelola yang mencegah pengurangan risiko berulang pada instrumen mitigasi sejenis (misalnya asuransi dan jaminan tidak mengurangi dampak dua kali).",
  },
  {
    term: "Pintasan Keyboard",
    desc: "Tekan angka 1–4 pada keyboard (di luar kolom input) untuk berpindah antar modul dengan cepat.",
  },
];

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#111827] border border-slate-700 shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#006CB8]/20 border border-[#006CB8]/40 flex items-center justify-center text-[#00A3E0]">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 id="help-dialog-title" className="text-base font-bold text-white">
              Bantuan &amp; Kamus Istilah TPRM
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog bantuan"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <dl className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {GLOSSARY_ITEMS.map((item) => (
            <div key={item.term} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <dt className="text-xs font-semibold text-[#00A3E0]">{item.term}</dt>
              <dd className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</dd>
            </div>
          ))}
        </dl>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#006CB8] hover:bg-[#007ed6] text-white text-xs font-semibold transition-colors"
          >
            Mengerti, Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

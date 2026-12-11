"use client";

import { BookOpen, Check, Copy, Network, Terminal } from "lucide-react";
import { useMemo, useState } from "react";
import { SCHEMA_TABLES } from "@/data/schema-definitions";

interface SchemaTabProps {
  onNotify: (title: string, message: string, tone: "success" | "warning" | "danger" | "info") => void;
}

const BADGE_CLASSES = {
  blue: "bg-[#006CB8]/20 text-cyan-300",
  purple: "bg-purple-500/20 text-purple-300",
  emerald: "bg-emerald-500/20 text-emerald-300",
  amber: "bg-amber-500/20 text-amber-300",
  red: "bg-red-500/20 text-red-300",
  cyan: "bg-cyan-500/20 text-cyan-300",
};

export function SchemaTab({ onNotify }: SchemaTabProps) {
  const [selectedKey, setSelectedKey] = useState(SCHEMA_TABLES[0].key);
  const [copiedMode, setCopiedMode] = useState<"single" | "all" | null>(null);

  const selectedTable = useMemo(
    () => SCHEMA_TABLES.find((t) => t.key === selectedKey) || SCHEMA_TABLES[0],
    [selectedKey]
  );

  const copyDdl = async (mode: "single" | "all") => {
    const text =
      mode === "all"
        ? `CREATE SCHEMA IF NOT EXISTS tprm_ccrm;\n\n${SCHEMA_TABLES.map((t) => t.ddl).join(
            "\n\n"
          )}`
        : selectedTable.ddl;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      onNotify(
        "DDL Tersalin",
        mode === "all"
          ? "Seluruh script DDL PostgreSQL (7 tabel) berhasil disalin ke clipboard."
          : `Script SQL PostgreSQL untuk tabel "${selectedTable.key}" berhasil disalin.`,
        "success"
      );
      setTimeout(() => setCopiedMode(null), 2000);
    } catch {
      onNotify("Gagal Menyalin", "Silakan salin kode secara manual dari panel DDL.", "warning");
    }
  };

  return (
    <section className="space-y-6">
      {/* Top Header Info */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              PostgreSQL 16 + pgvector (AI Ready)
            </span>
            <h2 className="text-base font-bold text-white">
              Arsitektur Relational Database &amp; Kamus Data TPRM
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Klik pada salah satu entitas tabel di diagram ERD untuk memeriksa struktur kolom, tipe
            data, constraint relasi, dan kepatuhan UU PDP No. 27/2022.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => copyDdl("single")}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            {copiedMode === "single" ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4 text-[#00A3E0]" />
            )}
            <span>Salin DDL Tabel Ini</span>
          </button>
          <button
            type="button"
            onClick={() => copyDdl("all")}
            className="px-4 py-2.5 rounded-xl bg-[#006CB8] hover:bg-[#007ed6] text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            {copiedMode === "all" ? (
              <Check className="w-4 h-4 text-emerald-300" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>Salin Semua DDL (7 Tabel)</span>
          </button>
        </div>
      </div>

      {/* Interactive ERD Visual Canvas */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Network className="w-4 h-4 text-[#00A3E0]" />
            Entity-Relationship Diagram (7 Core Tables)
          </span>
          <span className="text-xs text-slate-400">Relasi 1:N &bull; Foreign Key Terintegrasi</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SCHEMA_TABLES.map((table) => {
            const isActive = table.key === selectedKey;
            return (
              <button
                key={table.key}
                type="button"
                onClick={() => setSelectedKey(table.key)}
                className={`text-left rounded-xl glass-subpanel p-3.5 border transition-all cursor-pointer ${
                  table.colSpan === 2 ? "lg:col-span-2" : ""
                } ${
                  isActive
                    ? "border-[#00A3E0] bg-[#006CB8]/20 ring-2 ring-[#00A3E0]/40 -translate-y-0.5 shadow-lg"
                    : "border-slate-700 hover:border-[#00A3E0]/70 hover:-translate-y-0.5"
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-700/80">
                  <span className="font-mono text-xs font-bold text-[#00A3E0] truncate">
                    {table.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${
                      BADGE_CLASSES[table.badgeTone]
                    }`}
                  >
                    {table.badge}
                  </span>
                </div>
                <ul
                  className={`space-y-1 text-xs font-mono text-slate-300 ${
                    table.colSpan === 2 ? "grid grid-cols-1 sm:grid-cols-2 gap-x-4" : ""
                  }`}
                >
                  {table.summaryColumns.map((col) => (
                    <li key={col.label} className="truncate">
                      <span
                        className={
                          col.role === "PK"
                            ? "text-amber-400 font-semibold"
                            : col.role === "FK"
                            ? "text-cyan-400 font-semibold"
                            : "text-slate-500"
                        }
                      >
                        {col.role}
                      </span>{" "}
                      {col.label}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Data Dictionary Table & PostgreSQL DDL Script */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#00A3E0]" />
              <span>
                Kamus Data (Data Dictionary):{" "}
                <code className="text-[#00A3E0] font-mono">{selectedTable.key}</code>
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">{selectedTable.desc}</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-xs font-semibold uppercase text-slate-400 border-b border-slate-800">
                  <th className="py-2.5 px-3">Nama Kolom</th>
                  <th className="py-2.5 px-3">Tipe Data</th>
                  <th className="py-2.5 px-3">Key / Constraint</th>
                  <th className="py-2.5 px-3">Deskripsi &amp; Aturan Tata Kelola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {selectedTable.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#00A3E0]">
                      {col.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-300">{col.type}</td>
                    <td className="py-2.5 px-3 font-mono text-amber-400">{col.key}</td>
                    <td className="py-2.5 px-3 text-slate-300 leading-relaxed">{col.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>PostgreSQL DDL Schema</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">schema: tprm_ccrm</span>
          </div>
          <pre className="flex-1 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto max-h-[380px] leading-relaxed">
            {selectedTable.ddl}
          </pre>
        </div>
      </div>
    </section>
  );
}

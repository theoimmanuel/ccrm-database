"use client";

import {
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Gauge,
  GitMerge,
  PieChart,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { BusinessCategory, Counterparty, RiskTier } from "@/types/tprm";

interface CatalogTabProps {
  counterparties: Counterparty[];
  entityMerged: boolean;
  onExecuteEntityMerge: () => void;
  onOpenInAdvisor: (counterpartyId: string) => void;
}

const DOMAIN_LABELS: { key: keyof Counterparty["domains"]; short: string; label: string }[] = [
  { key: "legal", short: "LGL", label: "Legal & Compliance" },
  { key: "ubo", short: "UBO", label: "UBO / PEP" },
  { key: "fin", short: "FIN", label: "Finansial" },
  { key: "rep", short: "REP", label: "Reputasi" },
  { key: "ops", short: "OPS", label: "Operasional" },
  { key: "hsse", short: "ESG", label: "ESG & HSSE" },
];

export function CatalogTab({
  counterparties,
  entityMerged,
  onExecuteEntityMerge,
  onOpenInAdvisor,
}: CatalogTabProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | BusinessCategory>("ALL");
  const [tierFilter, setTierFilter] = useState<"ALL" | RiskTier>("ALL");
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  const kpis = useMemo(() => {
    const total = counterparties.length;
    const high = counterparties.filter((c) => c.tier === "High").length;
    const med = counterparties.filter((c) => c.tier === "Medium").length;
    const low = counterparties.filter((c) => c.tier === "Low").length;
    const avg =
      total > 0
        ? (counterparties.reduce((acc, c) => acc + c.score, 0) / total).toFixed(1)
        : "0.0";
    const alerts = counterparties.reduce((acc, c) => acc + c.alerts, 0);
    return { total, high, med, low, avg, alerts };
  }, [counterparties]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return counterparties.filter((item) => {
      const matchText =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.scheme.toLowerCase().includes(q) ||
        item.npwp.toLowerCase().includes(q);
      const matchCat = categoryFilter === "ALL" || item.category === categoryFilter;
      const matchTier = tierFilter === "ALL" || item.tier === tierFilter;
      return matchText && matchCat && matchTier;
    });
  }, [counterparties, search, categoryFilter, tierFilter]);

  const hasActiveFilter =
    search.trim() !== "" || categoryFilter !== "ALL" || tierFilter !== "ALL";

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("ALL");
    setTierFilter("ALL");
  };

  return (
    <section className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Total Counterparty Terpusat
              </p>
              <h2 className="text-3xl font-bold text-white mt-1">{kpis.total}</h2>
              <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Terpetakan Group ID</span>
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#006CB8]/20 border border-[#006CB8]/40 flex items-center justify-center text-[#00A3E0] shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Distribusi Risk Tiering
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-bold">
                  {kpis.high} High
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
                  {kpis.med} Med
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold">
                  {kpis.low} Low
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2">Basis: Fuzzy AHP 6 Domain</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <PieChart className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Rata-Rata Skor CRBDD
              </p>
              <h2 className="text-3xl font-bold text-white mt-1">
                {kpis.avg} <span className="text-sm font-normal text-slate-400">/ 100</span>
              </h2>
              <p className="text-xs text-[#00A3E0] mt-2">Threshold Eligible: &ge; 75.0</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <Gauge className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex justify-between items-start gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Continuous Monitoring Alert
              </p>
              <h2 className="text-3xl font-bold text-[#ED1B2F] mt-1">{kpis.alerts}</h2>
              <p className="text-xs text-slate-400 mt-2">PEP/UBO Hit &amp; Adverse Media</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-[#ED1B2F] shrink-0">
              <Bell className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Entity Resolution Simulator Banner / Drawer */}
      <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-[#00A3E0]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase rounded-md bg-[#00A3E0]/20 text-[#00A3E0]">
                AI Data Cleansing Engine
              </span>
              <h3 className="text-sm font-semibold text-white">
                Entity Resolution &amp; Deduplikasi Master Data Subholding (KPI, PPN, PIS)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Menyatukan entitas mitra dengan variasi penulisan nama/NPWP dari database DMUT
              Subholding menjadi satu <strong className="text-slate-200">Group Counterparty ID</strong>{" "}
              tunggal untuk mencegah konflik kepentingan dan eksposur ganda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSimulatorOpen((prev) => !prev)}
            aria-expanded={simulatorOpen}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#006CB8] to-[#00A3E0] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 shadow-lg transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{simulatorOpen ? "Tutup Simulasi" : "Jalankan Simulasi Entity Resolution"}</span>
            {simulatorOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {simulatorOpen && (
          <div className="mt-5 pt-5 border-t border-slate-800 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Raw Subholding Records */}
              <div className="lg:col-span-5 glass-subpanel rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-amber-400" />
                    Raw Records Lintas Subholding (3 Duplikat)
                  </span>
                  <span className="text-xs font-mono text-slate-400">Before Cleansing</span>
                </div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-700/80 flex justify-between items-center gap-2">
                    <div>
                      <span className="text-amber-400 font-semibold">[DMUT-KPI]</span> PT. ENERGI
                      SAMUDERA RAYA
                      <div className="text-xs text-slate-400 mt-0.5">
                        NPWP: 01.842.991.4-091.000 &bull; Jakarta
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs shrink-0">
                      Sim: 96%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-700/80 flex justify-between items-center gap-2">
                    <div>
                      <span className="text-cyan-400 font-semibold">[VENDOR-PPN]</span> ENERGI
                      SAMUDERA RAYA, PT
                      <div className="text-xs text-slate-400 mt-0.5">
                        NPWP: 018429914091000 &bull; Jaksel
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs shrink-0">
                      Sim: 94%
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-700/80 flex justify-between items-center gap-2">
                    <div>
                      <span className="text-purple-400 font-semibold">[CHARTER-PIS]</span> PT ENERGI
                      SAMUDRA RAYA
                      <div className="text-xs text-slate-400 mt-0.5">
                        ID: AHU-004129.AH.01.01 &bull; DKI
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs shrink-0">
                      Fuzzy: 89%
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button Center */}
              <div className="lg:col-span-2 flex flex-col items-center justify-center gap-2 py-2">
                <button
                  type="button"
                  onClick={onExecuteEntityMerge}
                  disabled={entityMerged}
                  className={`w-full py-2.5 px-3 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer ${
                    entityMerged
                      ? "bg-slate-700 text-slate-300 cursor-default"
                      : "bg-emerald-600 hover:bg-emerald-500"
                  }`}
                >
                  {entityMerged ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Merged ke Katalog</span>
                    </>
                  ) : (
                    <>
                      <GitMerge className="w-4 h-4" />
                      <span>Merge &amp; Terbitkan ID</span>
                    </>
                  )}
                </button>
                <span className="text-xs text-slate-400 text-center">
                  Levenshtein + NPWP/AHU Deterministic Match
                </span>
              </div>

              {/* Golden Record Output */}
              <div className="lg:col-span-5 glass-subpanel rounded-xl p-4 border border-emerald-500/40 space-y-2.5">
                <div className="text-xs font-semibold text-emerald-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Golden Record Katalog Terpusat
                  </span>
                  <span className="text-xs font-mono text-emerald-300">Single Source of Truth</span>
                </div>

                {entityMerged ? (
                  <div className="p-3.5 rounded-lg bg-slate-950/90 border border-emerald-500/30 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-emerald-400">
                        GRP-ID-2026-007 (COMMITTED)
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                        Active in Master DB
                      </span>
                    </div>
                    <p className="font-semibold text-white">PT ENERGI SAMUDERA RAYA</p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      3 entitas duplikat dari DMUT-KPI, VENDOR-PPN, dan CHARTER-PIS berhasil
                      dikonsolidasikan ke dalam katalog.
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg bg-slate-950/90 border border-emerald-500/30 text-xs space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#00A3E0]">
                        GRP-ID-2026-007 (Preview)
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                        Ready to Commit
                      </span>
                    </div>
                    <p className="font-semibold text-white">PT ENERGI SAMUDERA RAYA</p>
                    <p className="text-xs text-slate-400">
                      NPWP Standar:{" "}
                      <span className="font-mono text-slate-200">01.842.991.4-091.000</span> |
                      Kategori: <span className="text-cyan-300">Hydro (Shipping/Charter)</span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Klik <strong className="text-white">&ldquo;Merge &amp; Terbitkan ID&rdquo;</strong>{" "}
                      untuk menambahkan entitas terpadu ini langsung ke Katalog Counterparty.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Katalog Counterparty Terpusat Table Card */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Table2 className="w-4 h-4 text-[#00A3E0]" />
              <span>Katalog Counterparty Terpusat (Master Database CRBDD)</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Menampilkan skor pembobotan Fuzzy AHP pada 6 domain risiko dan status kelayakan
              perikatan.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, Group ID, NPWP..."
                aria-label="Cari counterparty"
                className="pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00A3E0] w-52 sm:w-60"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "ALL" | BusinessCategory)}
              aria-label="Filter kategori bisnis"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-[#00A3E0]"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="Hydro">Hydro (Migas/BBM/LPG)</option>
              <option value="Non-Hydro">Non-Hydro (EPC/Jasa)</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as "ALL" | RiskTier)}
              aria-label="Filter risk tier"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-[#00A3E0]"
            >
              <option value="ALL">Semua Risk Tier</option>
              <option value="High">High Risk (Enhanced DD)</option>
              <option value="Medium">Medium Risk (Standard DD)</option>
              <option value="Low">Low Risk (Basic DD)</option>
            </select>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Responsive Table Wrapper */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/95 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">Group ID &amp; Entitas</th>
                <th className="py-3.5 px-3">Kategori &amp; Skema Perpres</th>
                <th className="py-3.5 px-3">Yurisdiksi</th>
                <th className="py-3.5 px-3">Skor 6 Domain CRBDD (0–100)</th>
                <th className="py-3.5 px-3 text-center">Fuzzy AHP Rating</th>
                <th className="py-3.5 px-3 text-center">Status Keputusan</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-4 text-center text-slate-400 space-y-3">
                    <p className="text-sm">Tidak ada counterparty yang cocok dengan filter saat ini.</p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-xl bg-[#006CB8] hover:bg-[#007ed6] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Hapus Semua Filter</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const tierBadge = {
                    High: "bg-red-500/20 text-red-400 border-red-500/40",
                    Medium: "bg-amber-500/20 text-amber-300 border-amber-500/40",
                    Low: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
                  }[item.tier];

                  const statusBadge = {
                    Eligible: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
                    Conditional: "bg-amber-500/20 text-amber-300 border-amber-500/40",
                    Hold: "bg-red-500/20 text-red-300 border-red-500/40",
                    Reject: "bg-rose-950 text-rose-400 border-rose-700",
                  }[item.status];

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#00A3E0]/[0.06] transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-semibold text-[#00A3E0]">
                          {item.id}
                        </div>
                        <div className="font-semibold text-white text-sm mt-0.5">{item.name}</div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">
                          ID/NPWP: {item.npwp}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            item.category === "Hydro"
                              ? "bg-[#006CB8]/25 text-cyan-300"
                              : "bg-purple-500/20 text-purple-300"
                          }`}
                        >
                          {item.category}
                        </span>
                        <div className="text-xs text-slate-300 mt-1">{item.scheme}</div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-300">{item.jurisdiction}</td>
                      <td className="py-3.5 px-3">
                        <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
                          {DOMAIN_LABELS.map((dom) => {
                            const val = item.domains[dom.key];
                            const isLow = val < 60;
                            return (
                              <span
                                key={dom.key}
                                title={`${dom.label}: ${val}/100`}
                                className={`px-2 py-0.5 rounded bg-slate-900 border ${
                                  isLow
                                    ? "text-red-400 border-red-500/40"
                                    : "text-slate-200 border-slate-800"
                                }`}
                              >
                                {dom.short}:{val}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <div className="font-mono font-bold text-base text-white">
                          {item.score.toFixed(1)}
                        </div>
                        <span
                          className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tierBadge}`}
                        >
                          {item.tier} Risk
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusBadge}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenInAdvisor(item.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#006CB8]/20 hover:bg-[#006CB8] text-[#00A3E0] hover:text-white border border-[#006CB8]/40 text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>Evaluasi</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

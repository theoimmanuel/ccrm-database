"use client";

import { Bot, Save, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";
import {
  calculateIcramAssessment,
  crbddScoreToProbability,
  getRiskLevelMeta,
  PERPRES_SCHEMES,
} from "@/lib/scoring";
import type {
  ContractualAspectScores,
  Counterparty,
  DecisionStatus,
  PerpresScheme,
  RiskTreatments,
} from "@/types/tprm";

interface AdvisorTabProps {
  counterparties: Counterparty[];
  selectedEntityId: string;
  onSelectEntity: (id: string) => void;
  scheme: PerpresScheme;
  onChangeScheme: (scheme: PerpresScheme) => void;
  aspects: ContractualAspectScores;
  onChangeAspect: (key: keyof ContractualAspectScores, value: number) => void;
  treatments: RiskTreatments;
  onChangeTreatment: (key: keyof RiskTreatments, checked: boolean) => void;
  onSaveToCatalog: (entityId: string, newStatus: DecisionStatus) => void;
}

const ASPECT_CONFIG: {
  key: keyof ContractualAspectScores;
  title: string;
  isNew?: boolean;
  desc: string;
}[] = [
  {
    key: "law",
    title: "Governing Law & Jurisdiction",
    isNew: true,
    desc: "Pilihan hukum asing (Inggris/NY) & seat arbitrase (SIAC/LCIA).",
  },
  {
    key: "integrity",
    title: "Anti-Corruption, Sanctions & UBO",
    isNew: true,
    desc: "Keterkaitan PEP/UBO dan paparan sanksi ekspor/OFAC.",
  },
  {
    key: "liability",
    title: "Damage, Liability Cap & Indemnities",
    desc: "Batasan ganti rugi, consequential loss, dan jaminan pelaksanaan.",
  },
  {
    key: "price",
    title: "Price Adjustment & Commerciality",
    isNew: true,
    desc: "Formula eskalasi harga, take-or-pay, & risiko onerous contract.",
  },
  {
    key: "hsse",
    title: "HSSE Requirements & CSMS",
    isNew: true,
    desc: "Kepatuhan keselamatan operasi, tumpahan minyak, & standar ESG.",
  },
  {
    key: "exit",
    title: "Exit Clause, Force Majeure & Dispute",
    desc: "Hak terminasi dini, klausul hardship, & multi-tier dispute resolution.",
  },
];

export function AdvisorTab({
  counterparties,
  selectedEntityId,
  onSelectEntity,
  scheme,
  onChangeScheme,
  aspects,
  onChangeAspect,
  treatments,
  onChangeTreatment,
  onSaveToCatalog,
}: AdvisorTabProps) {
  const entity = useMemo(
    () => counterparties.find((c) => c.id === selectedEntityId) || counterparties[0],
    [counterparties, selectedEntityId]
  );

  const calculation = useMemo(
    () => calculateIcramAssessment(entity, scheme, aspects, treatments),
    [entity, scheme, aspects, treatments]
  );

  const crbddProb = crbddScoreToProbability(entity.score);
  const inhMeta = getRiskLevelMeta(calculation.inherentScore);
  const tgtMeta = getRiskLevelMeta(calculation.targetScore);

  const toneBadgeMap = {
    red: "bg-red-500/20 text-red-400",
    orange: "bg-orange-500/20 text-orange-400",
    amber: "bg-amber-500/20 text-amber-300",
    emerald: "bg-emerald-500/20 text-emerald-400",
  };

  const toneTextMap = {
    red: "text-red-400",
    orange: "text-orange-400",
    amber: "text-amber-300",
    emerald: "text-emerald-400",
  };

  const decisionBadgeCls =
    calculation.decisionBadge === "HOLD / ESCALATE STEERCO"
      ? "bg-red-500/20 text-red-400 border-red-500/40"
      : calculation.decisionBadge === "CONDITIONAL APPROVAL"
      ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
      : "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";

  const recBorderMap = {
    red: "border-red-500/40 bg-red-500/10",
    amber: "border-amber-500/35 bg-amber-500/5",
    cyan: "border-[#00A3E0]/35 bg-[#006CB8]/10",
    emerald: "border-emerald-500/35 bg-emerald-500/5",
  };

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* LEFT PANEL: Input & Parameter Controls (7 cols) */}
      <div className="xl:col-span-7 glass-panel rounded-2xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#00A3E0]" />
              <span>Parameter Evaluasi Kontrak &amp; Simulasi Skor (ICRAM v2.0)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Terintegrasi otomatis dengan Counterparty Risk Rating (CRBDD) sebagai input
              probabilitas.
            </p>
          </div>
          <span className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-[#00A3E0] self-start sm:self-auto shrink-0">
            No Double-Counting: ACTIVE
          </span>
        </div>

        {/* Step 1: Counterparty & Regulatory Scheme Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="adv-counterparty-select"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              1. Pilih Counterparty dari Katalog
            </label>
            <select
              id="adv-counterparty-select"
              value={entity.id}
              onChange={(e) => onSelectEntity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-[#00A3E0]"
            >
              {counterparties.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.name} (CRBDD: {c.score})
                </option>
              ))}
            </select>
            <div className="mt-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs flex items-center justify-between gap-2">
              <span className="text-slate-400">
                Skor CRBDD: <strong className="text-white font-mono">{entity.score}</strong> (
                {entity.tier})
              </span>
              <span className="font-mono font-semibold text-[#00A3E0]">
                &rarr; Probabilitas: P{crbddProb}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="adv-scheme-select"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              2. Skema Pengadaan (Perpres 26 &amp; 107/2026)
            </label>
            <select
              id="adv-scheme-select"
              value={scheme}
              onChange={(e) => onChangeScheme(e.target.value as PerpresScheme)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-[#00A3E0]"
            >
              {Object.entries(PERPRES_SCHEMES).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
            <div className="mt-2 p-2.5 rounded-xl bg-[#006CB8]/10 border border-[#006CB8]/30 text-xs text-cyan-200 leading-relaxed">
              {PERPRES_SCHEMES[scheme].note}
            </div>
          </div>
        </div>

        {/* Step 2: Contractual Aspects Assessment */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              3. Penilaian Eksposur Aspek Kontraktual ICRAM v2.0 (Skala Dampak 1 – 5)
            </span>
            <span className="text-xs text-slate-400">1 = Sangat Rendah | 5 = Kritis</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ASPECT_CONFIG.map((asp) => {
              const val = aspects[asp.key];
              const badgeColor =
                val >= 4
                  ? "text-red-400 bg-red-500/15 border-red-500/30"
                  : val === 3
                  ? "text-amber-300 bg-amber-500/15 border-amber-500/30"
                  : "text-emerald-400 bg-emerald-500/15 border-emerald-500/30";
              return (
                <div key={asp.key} className="p-3.5 rounded-xl glass-subpanel space-y-2">
                  <div className="flex justify-between items-center gap-2 text-xs">
                    <label htmlFor={`asp-${asp.key}`} className="font-medium text-slate-200">
                      {asp.title}{" "}
                      {asp.isNew && <span className="text-[#00A3E0] font-semibold">(Baru)</span>}
                    </label>
                    <span
                      className={`px-2 py-0.5 rounded-md border font-mono font-bold text-xs ${badgeColor}`}
                    >
                      {val} / 5
                    </span>
                  </div>
                  <input
                    id={`asp-${asp.key}`}
                    type="range"
                    min={1}
                    max={5}
                    value={val}
                    onChange={(e) => onChangeAspect(asp.key, Number(e.target.value))}
                  />
                  <p className="text-xs text-slate-400 leading-relaxed">{asp.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Risk Treatment Library Selection */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              4. Pemilihan Risk Treatment Library (ICRAM v2.0)
            </span>
            <span className="text-xs text-emerald-400">
              Menurunkan Inherent &rarr; Target Residual
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors ${
                treatments.reduceClause
                  ? "bg-cyan-500/10 border-[#00A3E0]/60"
                  : "bg-slate-900/90 border-slate-700 hover:border-slate-500"
              }`}
            >
              <input
                type="checkbox"
                checked={treatments.reduceClause}
                onChange={(e) => onChangeTreatment("reduceClause", e.target.checked)}
                className="mt-0.5 accent-[#00A3E0] w-4 h-4 shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-cyan-300">Reduce (Klausul)</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                  Renegosiasi Liability Cap, Sanctions &amp; Exit (-1 Prob)
                </div>
              </div>
            </label>

            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors ${
                treatments.shareBond
                  ? "bg-emerald-500/10 border-emerald-500/60"
                  : "bg-slate-900/90 border-slate-700 hover:border-slate-500"
              }`}
            >
              <input
                type="checkbox"
                checked={treatments.shareBond}
                onChange={(e) => onChangeTreatment("shareBond", e.target.checked)}
                className="mt-0.5 accent-emerald-400 w-4 h-4 shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-emerald-300">Share (Jaminan)</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                  Performance Bond / SBLC &amp; Parent Guarantee (-1 Impact)
                </div>
              </div>
            </label>

            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors ${
                treatments.shareInsurance
                  ? "bg-emerald-500/10 border-emerald-500/60"
                  : "bg-slate-900/90 border-slate-700 hover:border-slate-500"
              }`}
            >
              <input
                type="checkbox"
                checked={treatments.shareInsurance}
                onChange={(e) => onChangeTreatment("shareInsurance", e.target.checked)}
                className="mt-0.5 accent-emerald-400 w-4 h-4 shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-emerald-300">Share (Asuransi)</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                  Marine Cargo / CAR Insurance &amp; Escrow (-1 Impact)
                </div>
              </div>
            </label>

            <label
              className={`p-3 rounded-xl border cursor-pointer flex items-start gap-2.5 transition-colors ${
                treatments.avoid
                  ? "bg-red-500/15 border-red-500/60"
                  : "bg-slate-900/90 border-slate-700 hover:border-slate-500"
              }`}
            >
              <input
                type="checkbox"
                checked={treatments.avoid}
                onChange={(e) => onChangeTreatment("avoid", e.target.checked)}
                className="mt-0.5 accent-[#ED1B2F] w-4 h-4 shrink-0"
              />
              <div>
                <div className="text-xs font-semibold text-red-400">Avoid / Hold</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                  Tunda/tolak perikatan jika di atas Risk Limit
                </div>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Heatmap 5x5 & Advisor Output (5 cols) */}
      <div className="xl:col-span-5 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-5">
        <div className="space-y-5">
          {/* Score Summary Banner */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase font-semibold">
                Inherent Risk (Awal)
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-1 mt-1.5">
                <span className={`text-xl font-bold font-mono ${toneTextMap[inhMeta.tone]}`}>
                  P{calculation.inherentProb} &times; D{calculation.inherentImpact}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${toneBadgeMap[inhMeta.tone]}`}>
                  {inhMeta.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Probabilitas ditarik dari skor CRBDD</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/95 border border-emerald-500/30">
              <div className="text-xs text-slate-400 uppercase font-semibold">
                Target Residual Risk
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-1 mt-1.5">
                <span className={`text-xl font-bold font-mono ${toneTextMap[tgtMeta.tone]}`}>
                  P{calculation.targetProb} &times; D{calculation.targetImpact}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${toneBadgeMap[tgtMeta.tone]}`}>
                  {tgtMeta.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Setelah mitigasi Risk Treatment</p>
            </div>
          </div>

          {/* 5x5 Risk Heatmap Visualization */}
          <div className="glass-subpanel rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-white">
                Matriks Heatmap Risiko 5&times;5 (BUMN Standard)
              </span>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-white ring-2 ring-red-500 inline-block" />
                  Inherent
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-cyan-300 ring-2 ring-emerald-500 inline-block" />
                  Target Residual
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-xs font-semibold text-slate-400 -rotate-90 w-5 text-center shrink-0 tracking-wider">
                PROB
              </div>
              <div className="flex-1 grid grid-cols-5 gap-1.5 aspect-[5/3.5]">
                {[5, 4, 3, 2, 1].map((p) =>
                  [1, 2, 3, 4, 5].map((d) => {
                    const val = p * d;
                    let cellBg = "bg-emerald-600/35 border-emerald-500/30";
                    if (val >= 15) cellBg = "bg-red-600/45 border-red-500/40";
                    else if (val >= 10) cellBg = "bg-orange-500/40 border-orange-500/40";
                    else if (val >= 5) cellBg = "bg-amber-500/35 border-amber-500/35";

                    const isInh = p === calculation.inherentProb && d === calculation.inherentImpact;
                    const isTgt = p === calculation.targetProb && d === calculation.targetImpact;

                    return (
                      <div
                        key={`${p}-${d}`}
                        title={`Probabilitas ${p} × Dampak ${d} = Skor ${val}`}
                        className={`rounded-lg border ${cellBg} flex flex-col items-center justify-center relative p-1`}
                      >
                        <span className="text-[11px] font-mono text-slate-200/80 absolute top-0.5 left-1.5">
                          {val}
                        </span>
                        <div className="flex items-center gap-1 z-10 mt-2">
                          {isInh && isTgt ? (
                            <span className="px-1.5 py-0.5 rounded-full bg-white text-slate-950 font-bold text-[10px] shadow">
                              INH=TGT
                            </span>
                          ) : (
                            <>
                              {isInh && (
                                <span
                                  title="Inherent Risk"
                                  className="px-1.5 py-0.5 rounded-full bg-white text-slate-950 font-bold text-[10px] ring-2 ring-red-500 shadow-md"
                                >
                                  INH
                                </span>
                              )}
                              {isTgt && (
                                <span
                                  title="Target Residual Risk"
                                  className="px-1.5 py-0.5 rounded-full bg-cyan-300 text-slate-950 font-bold text-[10px] ring-2 ring-emerald-500 shadow-md"
                                >
                                  TGT
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            <div className="text-center text-xs font-semibold text-slate-400 mt-2 pl-7">
              DAMPAK (IMPACT 1 &rarr; 5)
            </div>
          </div>

          {/* Automated Clause & Governance Recommendations */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00A3E0] flex items-center gap-1.5">
                <Bot className="w-4 h-4" />
                <span>Rekomendasi Klausul &amp; Mitigasi (Advisor Engine)</span>
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${decisionBadgeCls}`}
              >
                {calculation.decisionBadge}
              </span>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {calculation.recommendations.length === 0 ? (
                <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-xs text-emerald-200">
                  Profil kontrak berada dalam batas toleransi risiko standar. Lanjutkan dengan
                  klausul baku Pertamina.
                </div>
              ) : (
                calculation.recommendations.map((r) => (
                  <div
                    key={r.title}
                    className={`p-3.5 rounded-xl border space-y-1 ${recBorderMap[r.color]}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{r.title}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-900/90 text-slate-300 shrink-0">
                        {r.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{r.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Save Assessment to Catalog */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Simpan hasil kalibrasi skor &amp; status ke{" "}
            <strong className="text-white">Master Katalog</strong>.
          </p>
          <button
            type="button"
            onClick={() => onSaveToCatalog(entity.id, calculation.mappedStatus)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#006CB8] to-[#00A3E0] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 shadow-lg transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Hasil ke Database</span>
          </button>
        </div>
      </div>
    </section>
  );
}

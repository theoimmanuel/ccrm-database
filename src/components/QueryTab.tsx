"use client";

import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FlaskConical,
  Globe,
  Landmark,
  Loader2,
  Newspaper,
  SearchCode,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { QUERY_PRESETS } from "@/data/mock-data";
import { calculateCrbddComposite } from "@/lib/scoring";
import type { ScreeningCard, ScreeningResult } from "@/types/tprm";

interface QueryTabProps {
  queryResult: ScreeningResult;
  onUpdateQueryResult: (result: ScreeningResult) => void;
  onPushToAdvisor: (result: ScreeningResult) => void;
  onNotify: (title: string, message: string, tone: "success" | "warning" | "danger" | "info") => void;
}

function CardIcon({ name }: { name: ScreeningCard["iconName"] }) {
  switch (name) {
    case "building":
      return <Building2 className="w-4 h-4 shrink-0" />;
    case "shield":
      return <ShieldCheck className="w-4 h-4 shrink-0" />;
    case "globe":
      return <Globe className="w-4 h-4 shrink-0" />;
    case "newspaper":
      return <Newspaper className="w-4 h-4 shrink-0" />;
    case "landmark":
      return <Landmark className="w-4 h-4 shrink-0" />;
    case "flask":
      return <FlaskConical className="w-4 h-4 shrink-0" />;
    case "ban":
      return <Ban className="w-4 h-4 shrink-0" />;
    default:
      return <AlertTriangle className="w-4 h-4 shrink-0" />;
  }
}

export function QueryTab({
  queryResult,
  onUpdateQueryResult,
  onPushToAdvisor,
  onNotify,
}: QueryTabProps) {
  const [name, setName] = useState(QUERY_PRESETS.pep.name);
  const [reg, setReg] = useState(QUERY_PRESETS.pep.reg);
  const [ubo, setUbo] = useState(QUERY_PRESETS.pep.ubo);
  const [activePreset, setActivePreset] = useState<"clean" | "pep" | "blu" | null>("pep");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const [connectors, setConnectors] = useState({
    ahu: true,
    ppatk: true,
    sanctions: true,
    media: true,
  });

  const handleLoadPreset = (key: "clean" | "pep" | "blu") => {
    const preset = QUERY_PRESETS[key];
    setName(preset.name);
    setReg(preset.reg);
    setUbo(preset.ubo);
    setActivePreset(key);
    onUpdateQueryResult({
      ...preset,
      timestamp: new Date().toLocaleTimeString("id-ID"),
      transactionId: `QRY-${Math.floor(100000 + Math.random() * 900000)}`,
    });
    onNotify("Preset Dimuat", `Menampilkan hasil screening API untuk ${preset.name}.`, "info");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);
    setActivePreset(null);
    try {
      const res = await fetch("/api/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          reg: reg.trim(),
          ubo: ubo.trim(),
          connectors,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal menghubungi endpoint screening");
      }

      const data: ScreeningResult = await res.json();
      onUpdateQueryResult(data);
      onNotify(
        "Query API Selesai",
        `Data eksternal untuk "${data.name}" berhasil diagregasi.`,
        "success"
      );
    } catch {
      onNotify("Gagal Menjalankan Query", "Terjadi kendala saat menghubungi TPRM API Gateway.", "danger");
    } finally {
      setIsLoading(false);
    }
  };

  const jsonPayload = useMemo(() => {
    const composite = calculateCrbddComposite(queryResult.domains);
    const maskedUbo = queryResult.ubo
      ? `${queryResult.ubo.substring(0, 4)}*** (UU-PDP-MASKED)`
      : "N/A";
    return {
      transaction_id: queryResult.transactionId || "QRY-202601",
      entity_name: queryResult.name,
      registration_id: queryResult.reg,
      ubo_subject_masked: maskedUbo,
      domain_scores_mapped: queryResult.domains,
      fuzzy_ahp_preliminary_score: composite,
      audit_compliance: "UU_27_2022_PDP_VERIFIED",
    };
  }, [queryResult]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonPayload, null, 2));
      setCopiedJson(true);
      onNotify("Payload Tersalin", "JSON Audit Trail berhasil disalin ke clipboard.", "success");
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      onNotify("Gagal Menyalin", "Silakan salin JSON secara manual.", "warning");
    }
  };

  const badgeToneClasses: Record<ScreeningResult["badgeTone"], string> = {
    emerald: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
    red: "bg-red-500/20 text-red-400 border-red-500/40",
    amber: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
  };

  const cardToneClasses: Record<ScreeningCard["color"], string> = {
    emerald: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
    amber: "border-amber-500/30 bg-amber-500/5 text-amber-400",
    red: "border-red-500/40 bg-red-500/10 text-red-400",
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Panel: Query Form & API Connectors */}
      <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-5">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase bg-[#006CB8]/20 text-[#00A3E0] border border-[#006CB8]/40">
            TPRM API Gateway
          </span>
          <h2 className="text-base font-bold text-white mt-2">
            Query Data Eksternal &amp; Verifikasi Otomatis
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
            Tarik data dari regulator dan penyedia intelijen risiko untuk memvalidasi 6 domain
            CRBDD.
          </p>
        </div>

        {/* Preset Scenarios */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Contoh Skenario Pengujian (Preset):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleLoadPreset("clean")}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                activePreset === "clean"
                  ? "bg-emerald-500/20 border-emerald-400 ring-1 ring-emerald-400/50"
                  : "bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/30"
              }`}
            >
              <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Entitas Bersih</span>
              </div>
              <div className="text-xs text-slate-400 truncate mt-1">PT Nusantara Energi</div>
            </button>

            <button
              type="button"
              onClick={() => handleLoadPreset("pep")}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                activePreset === "pep"
                  ? "bg-red-500/20 border-red-400 ring-1 ring-red-400/50"
                  : "bg-red-500/10 hover:bg-red-500/15 border-red-500/30"
              }`}
            >
              <div className="text-xs font-semibold text-red-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Hit PEP &amp; Sanksi</span>
              </div>
              <div className="text-xs text-slate-400 truncate mt-1">Caspian Petro Trading</div>
            </button>

            <button
              type="button"
              onClick={() => handleLoadPreset("blu")}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                activePreset === "blu"
                  ? "bg-cyan-500/20 border-cyan-400 ring-1 ring-cyan-400/50"
                  : "bg-cyan-500/10 hover:bg-cyan-500/15 border-cyan-500/30"
              }`}
            >
              <div className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                <span>Skema BLU</span>
              </div>
              <div className="text-xs text-slate-400 truncate mt-1">BLU Lemigas / Mitra</div>
            </button>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="q-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Nama Badan Usaha / Counterparty *
            </label>
            <input
              id="q-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-[#00A3E0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-reg" className="block text-xs font-medium text-slate-300 mb-1.5">
                NPWP / Reg. Number
              </label>
              <input
                id="q-reg"
                type="text"
                value={reg}
                onChange={(e) => setReg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-[#00A3E0]"
              />
            </div>
            <div>
              <label htmlFor="q-ubo" className="block text-xs font-medium text-slate-300 mb-1.5">
                Nama UBO / Direksi Utama
              </label>
              <input
                id="q-ubo"
                type="text"
                value={ubo}
                onChange={(e) => setUbo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-[#00A3E0]"
              />
            </div>
          </div>

          {/* Active Data Connectors Checkboxes */}
          <div className="pt-1">
            <div className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Sumber API &amp; Database Terhubung:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={connectors.ahu}
                  onChange={(e) => setConnectors((c) => ({ ...c, ahu: e.target.checked }))}
                  className="accent-[#00A3E0] rounded w-4 h-4"
                />
                <span>Ditjen AHU &amp; OSS RBA</span>
              </label>
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={connectors.ppatk}
                  onChange={(e) => setConnectors((c) => ({ ...c, ppatk: e.target.checked }))}
                  className="accent-[#00A3E0] rounded w-4 h-4"
                />
                <span>PPATK (UBO &amp; PEP)</span>
              </label>
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={connectors.sanctions}
                  onChange={(e) => setConnectors((c) => ({ ...c, sanctions: e.target.checked }))}
                  className="accent-[#00A3E0] rounded w-4 h-4"
                />
                <span>OFAC / EU / UN Sanctions</span>
              </label>
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={connectors.media}
                  onChange={(e) => setConnectors((c) => ({ ...c, media: e.target.checked }))}
                  className="accent-[#00A3E0] rounded w-4 h-4"
                />
                <span>NLP Adverse Media &amp; CSMS</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#006CB8] to-[#00A3E0] hover:opacity-95 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengagregasi Sumber Eksternal...</span>
              </>
            ) : (
              <>
                <SearchCode className="w-4 h-4" />
                <span>Eksekusi Query Multi-Sumber Sekarang</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Right Panel: Screening Results & JSON Payload */}
      <div className="lg:col-span-7 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">
                Hasil Agregasi Screening &amp; Bukti Domain
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {queryResult.timestamp
                  ? `Timestamp: ${queryResult.timestamp} WIB • Gateway: TPRM-HUB-01 • Latency: 312ms`
                  : "Status: Siap menerima permintaan API • Gateway: TPRM-HUB-01"}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
                badgeToneClasses[queryResult.badgeTone]
              }`}
            >
              {queryResult.badge}
            </span>
          </div>

          {/* 4 Structured Result Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {queryResult.cards.map((c) => (
              <div
                key={c.title}
                className={`p-4 rounded-xl border space-y-1.5 ${cardToneClasses[c.color]}`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <CardIcon name={c.iconName} />
                  <span>{c.title}</span>
                </div>
                <div className="text-xs font-semibold">{c.status}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{c.detail}</p>
              </div>
            ))}
          </div>

          {/* Raw JSON API Response Viewer */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#00A3E0]" />
                Standardized TPRM API JSON Payload (Audit Trail)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-emerald-400">
                  UU PDP Compliant (Masked PII)
                </span>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedJson ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#00A3E0]" />
                      <span>Salin JSON</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto max-h-48 leading-relaxed">
              {JSON.stringify(jsonPayload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Bridge Action to Scoring System */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Hasil verifikasi otomatis memetakan skor domain{" "}
            <strong className="text-white">Legal, UBO/PEP, &amp; Reputasi</strong> ke mesin skor.
          </p>
          <button
            type="button"
            onClick={() => onPushToAdvisor(queryResult)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0 shadow-md transition-all cursor-pointer"
          >
            <span>Kirim Hasil Query ke Scoring System</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

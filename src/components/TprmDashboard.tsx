"use client";

import {
  ChevronLeft,
  ChevronRight,
  Database,
  HelpCircle,
  Layers,
  Radar,
  Scale,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AdvisorTab } from "@/components/AdvisorTab";
import { CatalogTab } from "@/components/CatalogTab";
import { HelpDialog } from "@/components/HelpDialog";
import { QueryTab } from "@/components/QueryTab";
import { SchemaTab } from "@/components/SchemaTab";
import { ToastContainer, type ToastItem, type ToastTone } from "@/components/ToastContainer";
import {
  INITIAL_COUNTERPARTIES,
  MERGED_SAMUDERA_ENTITY,
  QUERY_PRESETS,
} from "@/data/mock-data";
import {
  calculateCrbddComposite,
  deriveStatusFromScore,
  deriveTierFromScore,
} from "@/lib/scoring";
import type {
  ContractualAspectScores,
  Counterparty,
  DecisionStatus,
  PerpresScheme,
  RiskTreatments,
  ScreeningResult,
  TabId,
} from "@/types/tprm";

const TAB_CONFIG: {
  id: TabId;
  label: string;
  stepTitle: string;
  stepGuide: string;
}[] = [
  {
    id: "catalog",
    label: "1. Katalog Counterparty (CRBDD)",
    stepTitle: "Pilih counterparty",
    stepGuide:
      "Cari atau saring tabel, lalu buka vendor di Advisor. Gunakan simulator untuk menggabungkan data duplikat Subholding.",
  },
  {
    id: "query",
    label: "2. Query Data Eksternal & API",
    stepTitle: "Periksa data eksternal",
    stepGuide:
      "Isi nama atau pilih contoh skenario, jalankan query multi-sumber, tinjau hasil, lalu kirim ke Scoring System.",
  },
  {
    id: "advisor",
    label: "3. Advisor & Scoring Engine",
    stepTitle: "Nilai risiko kontrak",
    stepGuide:
      "Pilih vendor dan skema Perpres, atur parameter dampak & mitigasi, lalu baca heatmap 5×5 dan rekomendasi klausul.",
  },
  {
    id: "schema",
    label: "4. Skema Database (ERD & DDL)",
    stepTitle: "Rujukan teknis database",
    stepGuide:
      "Klik salah satu tabel pada diagram ERD untuk memeriksa kamus data dan menyalin script DDL PostgreSQL.",
  },
];

const STORAGE_KEY = "pertamina_tprm_counterparties_v2";

function getInitialAspectsForTier(tier: Counterparty["tier"]): ContractualAspectScores {
  if (tier === "High") {
    return { law: 4, integrity: 5, liability: 4, price: 3, hsse: 3, exit: 3 };
  }
  if (tier === "Low") {
    return { law: 2, integrity: 1, liability: 2, price: 2, hsse: 2, exit: 2 };
  }
  return { law: 3, integrity: 3, liability: 3, price: 3, hsse: 3, exit: 3 };
}

export function TprmDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("catalog");
  const [counterparties, setCounterparties] = useState<Counterparty[]>(INITIAL_COUNTERPARTIES);
  const [entityMerged, setEntityMerged] = useState(false);
  const [queryResult, setQueryResult] = useState<ScreeningResult>(QUERY_PRESETS.pep);

  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>("GRP-ID-2026-002");
  const [scheme, setScheme] = useState<PerpresScheme>("impor_langsung");
  const [aspects, setAspects] = useState<ContractualAspectScores>(() =>
    getInitialAspectsForTier("High")
  );
  const [treatments, setTreatments] = useState<RiskTreatments>({
    reduceClause: true,
    shareBond: true,
    shareInsurance: false,
    avoid: false,
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);

  const addToast = useCallback((title: string, message: string, tone: ToastTone = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate persisted counterparties & URL hash on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Counterparty[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCounterparties(parsed);
          setEntityMerged(parsed.some((c) => c.id === MERGED_SAMUDERA_ENTITY.id));
        }
      }
    } catch {
      // Ignore invalid localStorage state
    }

    const hash = window.location.hash.replace("#", "") as TabId;
    if (TAB_CONFIG.some((t) => t.id === hash)) {
      setActiveTab(hash);
    }
  }, []);

  // Persist counterparties changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(counterparties));
    } catch {
      // Ignore storage quota errors
    }
  }, [counterparties]);

  const switchTab = useCallback((tabId: TabId) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${tabId}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Keyboard shortcuts 1-4
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /INPUT|SELECT|TEXTAREA/.test(target.tagName)) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < TAB_CONFIG.length) {
        switchTab(TAB_CONFIG[idx].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [switchTab]);

  const handleSelectAdvisorEntity = useCallback(
    (id: string) => {
      setSelectedAdvisorId(id);
      const found = counterparties.find((c) => c.id === id);
      if (found) {
        setAspects(getInitialAspectsForTier(found.tier));
      }
    },
    [counterparties]
  );

  const handleOpenInAdvisor = useCallback(
    (counterpartyId: string) => {
      handleSelectAdvisorEntity(counterpartyId);
      switchTab("advisor");
      addToast(
        "Data Dimuat ke Advisor",
        `Profil CRBDD untuk ${counterpartyId} siap dievaluasi dengan ICRAM v2.0.`,
        "info"
      );
    },
    [handleSelectAdvisorEntity, switchTab, addToast]
  );

  const handleExecuteEntityMerge = useCallback(() => {
    if (entityMerged) {
      addToast(
        "Sudah Digabungkan",
        "GRP-ID-2026-007 (PT Energi Samudera Raya) sudah terdaftar di Katalog Terpusat.",
        "info"
      );
      return;
    }
    setEntityMerged(true);
    setCounterparties((prev) => [MERGED_SAMUDERA_ENTITY, ...prev]);
    addToast(
      "Entity Resolution Berhasil",
      "3 duplikat Subholding digabung menjadi GRP-ID-2026-007 dan ditambahkan ke Katalog.",
      "success"
    );
  }, [entityMerged, addToast]);

  const handlePushQueryToAdvisor = useCallback(
    (result: ScreeningResult) => {
      const composite = calculateCrbddComposite(result.domains);
      const tier = deriveTierFromScore(composite);
      const status = deriveStatusFromScore(composite);

      let targetId = "";
      setCounterparties((prev) => {
        const existingIdx = prev.findIndex(
          (c) => c.name.toLowerCase() === result.name.toLowerCase()
        );
        if (existingIdx >= 0) {
          const updated = [...prev];
          const existing = updated[existingIdx];
          targetId = existing.id;
          updated[existingIdx] = {
            ...existing,
            domains: { ...result.domains },
            score: composite,
            tier,
            status,
          };
          return updated;
        }
        const newId = `GRP-ID-2026-${String(prev.length + 1).padStart(3, "0")}`;
        targetId = newId;
        const created: Counterparty = {
          id: newId,
          name: result.name,
          npwp: result.reg || "ID-REG-2026",
          category: result.category || "Hydro",
          scheme: result.scheme || "Impor Crude & Produk BBM",
          jurisdiction: result.jurisdiction || "Indonesia",
          domains: { ...result.domains },
          score: composite,
          tier,
          status,
          alerts: tier === "High" ? 2 : 0,
        };
        return [created, ...prev];
      });

      setSelectedAdvisorId(targetId);
      setAspects(getInitialAspectsForTier(tier));
      switchTab("advisor");
      addToast(
        "Terkirim ke Scoring Engine",
        `Skor CRBDD (${composite}) otomatis menjadi input probabilitas pada ICRAM v2.0.`,
        "success"
      );
    },
    [switchTab, addToast]
  );

  const handleSaveToCatalog = useCallback(
    (entityId: string, newStatus: DecisionStatus) => {
      let entityName = entityId;
      setCounterparties((prev) =>
        prev.map((c) => {
          if (c.id === entityId) {
            entityName = c.name;
            return { ...c, status: newStatus };
          }
          return c;
        })
      );
      addToast(
        "Asesmen Tersimpan",
        `Status keputusan ${entityName} diperbarui menjadi "${newStatus}" di Master Database.`,
        "success"
      );
    },
    [addToast]
  );

  const currentIndex = TAB_CONFIG.findIndex((t) => t.id === activeTab);
  const currentStep = TAB_CONFIG[currentIndex];

  const renderTabIcon = (id: TabId) => {
    switch (id) {
      case "catalog":
        return <Layers className="w-3.5 h-3.5 shrink-0" />;
      case "query":
        return <Radar className="w-3.5 h-3.5 shrink-0" />;
      case "advisor":
        return <Scale className="w-3.5 h-3.5 shrink-0" />;
      case "schema":
        return <Database className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* Top Navigation Header */}
      <header className="lg:sticky lg:top-0 z-40 glass-panel border-b border-[#243049] px-4 sm:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          {/* Brand & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center shadow-lg shrink-0">
              <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
                <path d="M22 6 L32 6 L28 15 L18 15 Z" fill="#ED1B2F" />
                <path d="M12 17 L27 17 L23 25 L8 25 Z" fill="#006CB8" />
                <path d="M10 27 L22 27 L19 34 L7 34 Z" fill="#8CC63F" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Enterprise TPRM &amp; Risk Engine
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-full bg-[#006CB8]/20 text-[#00A3E0] border border-[#006CB8]/40">
                  CRBDD + ICRAM v2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Direktorat Risk Management &bull; CCRM &amp; PSE UGM (Perpres 26 &amp; 107/2026)
              </p>
            </div>
          </div>

          {/* 4 Main Navigation Tabs */}
          <nav
            aria-label="Modul Utama TPRM"
            className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 overflow-x-auto"
          >
            {TAB_CONFIG.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#006CB8] text-white shadow-md"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/70"
                  }`}
                >
                  {renderTabIcon(tab.id)}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Guided Stepper Bar */}
      <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-4">
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div aria-live="polite" className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <span className="font-semibold text-white mr-2">
              Langkah {currentIndex + 1} dari {TAB_CONFIG.length}: {currentStep.stepTitle}
            </span>
            <span className="text-slate-400">{currentStep.stepGuide}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#00A3E0]" />
              <span>Bantuan</span>
            </button>
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => switchTab(TAB_CONFIG[currentIndex - 1].id)}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none text-xs text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={currentIndex === TAB_CONFIG.length - 1}
              onClick={() => switchTab(TAB_CONFIG[currentIndex + 1].id)}
              className="px-3 py-1.5 rounded-lg bg-[#006CB8] hover:bg-[#007ed6] disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "catalog" && (
          <CatalogTab
            counterparties={counterparties}
            entityMerged={entityMerged}
            onExecuteEntityMerge={handleExecuteEntityMerge}
            onOpenInAdvisor={handleOpenInAdvisor}
          />
        )}

        {activeTab === "query" && (
          <QueryTab
            queryResult={queryResult}
            onUpdateQueryResult={setQueryResult}
            onPushToAdvisor={handlePushQueryToAdvisor}
            onNotify={addToast}
          />
        )}

        {activeTab === "advisor" && (
          <AdvisorTab
            counterparties={counterparties}
            selectedEntityId={selectedAdvisorId}
            onSelectEntity={handleSelectAdvisorEntity}
            scheme={scheme}
            onChangeScheme={setScheme}
            aspects={aspects}
            onChangeAspect={(key, val) => setAspects((prev) => ({ ...prev, [key]: val }))}
            treatments={treatments}
            onChangeTreatment={(key, checked) =>
              setTreatments((prev) => ({ ...prev, [key]: checked }))
            }
            onSaveToCatalog={handleSaveToCatalog}
          />
        )}

        {activeTab === "schema" && <SchemaTab onNotify={addToast} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500">
        Sistem Manajemen Risiko Counterparty &amp; Contractual (CRBDD &amp; ICRAM v2.0) &bull; PT
        Pertamina (Persero) &amp; Pusat Studi Energi UGM (2026–2027)
      </footer>
    </>
  );
}

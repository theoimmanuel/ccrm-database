import type {
  AdvisorRecommendation,
  ContractualAspectScores,
  Counterparty,
  DecisionStatus,
  DomainScores,
  PerpresScheme,
  RiskTier,
  RiskTreatments,
} from "@/types/tprm";

/**
 * Fuzzy AHP weights across the 6 CRBDD domains.
 * Legal & UBO/PEP carry 20% each; Financial, Reputation, Operational, and ESG/HSSE carry 15% each.
 */
export const FUZZY_AHP_WEIGHTS: Record<keyof DomainScores, number> = {
  legal: 0.2,
  ubo: 0.2,
  fin: 0.15,
  rep: 0.15,
  ops: 0.15,
  hsse: 0.15,
};

export function calculateCrbddComposite(domains: DomainScores): number {
  const raw =
    domains.legal * FUZZY_AHP_WEIGHTS.legal +
    domains.ubo * FUZZY_AHP_WEIGHTS.ubo +
    domains.fin * FUZZY_AHP_WEIGHTS.fin +
    domains.rep * FUZZY_AHP_WEIGHTS.rep +
    domains.ops * FUZZY_AHP_WEIGHTS.ops +
    domains.hsse * FUZZY_AHP_WEIGHTS.hsse;
  return parseFloat(raw.toFixed(1));
}

export function deriveTierFromScore(score: number): RiskTier {
  if (score >= 80) return "Low";
  if (score >= 65) return "Medium";
  return "High";
}

export function deriveStatusFromScore(score: number): DecisionStatus {
  if (score >= 80) return "Eligible";
  if (score >= 65) return "Conditional";
  return "Hold";
}

/**
 * Maps CRBDD composite score (0-100) to ICRAM inherent probability level (1-5).
 * Higher CRBDD score indicates lower counterparty default/compliance probability.
 */
export function crbddScoreToProbability(score: number): number {
  if (score >= 85) return 1;
  if (score >= 75) return 2;
  if (score >= 65) return 3;
  if (score >= 55) return 4;
  return 5;
}

export const PERPRES_SCHEMES: Record<
  PerpresScheme,
  { label: string; note: string }
> = {
  impor_langsung: {
    label: "Pembelian Langsung Crude / Produk BBM (Impor)",
    note: "Perpres 26/2026: Wajib screening sanksi OFAC/EU, klausul force majeure geopolitik, & L/C.",
  },
  blu_lemigas: {
    label: "Kerja Sama Transaksi dengan BLU (Lemigas)",
    note: "Perpres 107/2026: Transaksi B2G dengan BLU; pastikan SLA kualitas komoditas & tata kelola PNBP/BLU.",
  },
  kpbpb_plb: {
    label: "Penyimpanan Komoditas di KPBPB / PLB",
    note: "Fasilitas KPBPB/PLB: Perhatikan risiko kepabeanan, susut (losses), dan asuransi penyimpanan.",
  },
  lng_jangka_panjang: {
    label: "Kontrak Jangka Panjang / LNG SPA Lintas Negara",
    note: "LNG SPA: Wajib klausul Price Review, Liability Cap ketat, & analisis yurisdiksi arbitrase asing.",
  },
  keadaan_mendesak: {
    label: "Pengadaan Keadaan Mendesak & Cadangan Energi",
    note: "Keadaan Mendesak: Wajib dokumentasi Business Judgment Rule (UU 16/2025) & audit trail lengkap.",
  },
};

export interface IcramCalculationResult {
  inherentProb: number;
  inherentImpact: number;
  inherentScore: number;
  targetProb: number;
  targetImpact: number;
  targetScore: number;
  decisionBadge: "HOLD / ESCALATE STEERCO" | "CONDITIONAL APPROVAL" | "ELIGIBLE TO PROCEED";
  mappedStatus: DecisionStatus;
  recommendations: AdvisorRecommendation[];
}

export function getRiskLevelMeta(score: number): {
  level: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
  label: string;
  tone: "red" | "orange" | "amber" | "emerald";
} {
  if (score >= 15) return { level: "EXTREME", label: `EXTREME (${score})`, tone: "red" };
  if (score >= 10) return { level: "HIGH", label: `HIGH (${score})`, tone: "orange" };
  if (score >= 5) return { level: "MODERATE", label: `MODERATE (${score})`, tone: "amber" };
  return { level: "LOW", label: `LOW (${score})`, tone: "emerald" };
}

export function calculateIcramAssessment(
  entity: Counterparty,
  scheme: PerpresScheme,
  aspects: ContractualAspectScores,
  treatments: RiskTreatments
): IcramCalculationResult {
  const inherentProb = crbddScoreToProbability(entity.score);
  const avgImpact =
    aspects.law * 0.2 +
    aspects.integrity * 0.25 +
    aspects.liability * 0.2 +
    aspects.price * 0.15 +
    aspects.hsse * 0.1 +
    aspects.exit * 0.1;

  const inherentImpact = Math.min(5, Math.max(1, Math.round(avgImpact)));
  const inherentScore = inherentProb * inherentImpact;

  let targetProb = inherentProb;
  let targetImpact = inherentImpact;

  // No double-counting rule: preventive clause reduces probability;
  // bond & insurance share impact once rather than stacking arbitrarily.
  if (treatments.reduceClause) targetProb = Math.max(1, targetProb - 1);
  if (treatments.shareBond) targetImpact = Math.max(1, targetImpact - 1);
  if (treatments.shareInsurance && !treatments.shareBond) {
    targetImpact = Math.max(1, targetImpact - 1);
  }

  const targetScore = targetProb * targetImpact;

  const recommendations: AdvisorRecommendation[] = [];
  let decisionBadge: IcramCalculationResult["decisionBadge"];
  let mappedStatus: DecisionStatus;

  if (treatments.avoid || targetScore >= 15) {
    decisionBadge = "HOLD / ESCALATE STEERCO";
    mappedStatus = "Hold";
    recommendations.push({
      title: "Eskalasi Komite Risiko & Opsi Avoid",
      tag: "Governance Alert",
      color: "red",
      text: "Target Residual berada di atas Risk Limit perusahaan. Sesuai Pedoman MR & Business Judgment Rule (UU 16/2025), perikatan wajib ditunda hingga temuan PEP/Sanksi terselesaikan.",
    });
  } else if (targetScore >= 8) {
    decisionBadge = "CONDITIONAL APPROVAL";
    mappedStatus = "Conditional";
  } else {
    decisionBadge = "ELIGIBLE TO PROCEED";
    mappedStatus = "Eligible";
  }

  if (aspects.integrity >= 4 || entity.domains.ubo < 65) {
    recommendations.push({
      title: "Klausul Anti-Corruption, UBO Disclosure & Sanctions",
      tag: "Aspek Baru ICRAM v2.0",
      color: "amber",
      text: "Wajib mencantumkan klausul representasi & jaminan kepatuhan sanksi (OFAC/EU/UN), hak audit atas perubahan UBO, serta hak terminasi sepihak (Immediate Exit) jika counterparty masuk daftar sanksi.",
    });
  }

  if (aspects.law >= 4 || entity.jurisdiction !== "Indonesia") {
    recommendations.push({
      title: "Penguatan Governing Law & Multi-Tier Dispute Clause",
      tag: "Arbitrase Lintas Negara",
      color: "cyan",
      text: "Gunakan penyelesaian sengketa berjenjang (Negosiasi 30 hari -> Mediasi -> Arbitrase SIAC/BANI). Pastikan perjanjian dwibahasa sesuai UU 24/2009 dan perhatikan syarat eksekuatur UU 30/1999.",
    });
  }

  if (aspects.liability >= 3) {
    recommendations.push({
      title: "Instrumen Risk Sharing (Performance Bond / SBLC)",
      tag: "Risk Treatment Library",
      color: "emerald",
      text: "Tetapkan Liability Cap proporsional (100% nilai kontrak), pengecualian consequential loss timbal balik, serta wajibkan Performance Bond / Standby L/C minimal 5%–10% dari bank grade-A.",
    });
  }

  if (scheme === "blu_lemigas" || scheme === "kpbpb_plb") {
    recommendations.push({
      title: "Penyelarasan Skema Perpres 26 & 107/2026",
      tag: "Regulatory Alignment",
      color: "cyan",
      text: "Sertakan klausul alokasi tanggung jawab kustodian, titik serah terima (custody transfer), mekanisme penyesuaian harga berkala, dan KRI monitoring inventori di fasilitas KPBPB/PLB.",
    });
  }

  return {
    inherentProb,
    inherentImpact,
    inherentScore,
    targetProb,
    targetImpact,
    targetScore,
    decisionBadge,
    mappedStatus,
    recommendations,
  };
}

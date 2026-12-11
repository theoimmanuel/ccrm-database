import type { Counterparty, ScreeningResult } from "@/types/tprm";

export const INITIAL_COUNTERPARTIES: Counterparty[] = [
  {
    id: "GRP-ID-2026-001",
    name: "PT Kilang Nusantara Energi",
    npwp: "01.304.552.1-091.000",
    category: "Hydro",
    scheme: "Pembelian Langsung Crude/BBM",
    jurisdiction: "Indonesia",
    domains: { legal: 88, ubo: 90, fin: 84, rep: 86, ops: 82, hsse: 85 },
    score: 86.2,
    tier: "Low",
    status: "Eligible",
    alerts: 0,
  },
  {
    id: "GRP-ID-2026-002",
    name: "Caspian Petro Trading Pte. Ltd.",
    npwp: "SG-UEN-201908442K",
    category: "Hydro",
    scheme: "Impor Crude & Produk BBM",
    jurisdiction: "Singapura / Inggris",
    domains: { legal: 62, ubo: 42, fin: 70, rep: 48, ops: 68, hsse: 65 },
    score: 57.4,
    tier: "High",
    status: "Hold",
    alerts: 2,
  },
  {
    id: "GRP-ID-2026-003",
    name: "BLU Lemigas (Kementerian ESDM)",
    npwp: "00.129.883.2-012.000",
    category: "Hydro",
    scheme: "Kerja Sama BLU (Perpres 107/2026)",
    jurisdiction: "Indonesia",
    domains: { legal: 95, ubo: 96, fin: 88, rep: 94, ops: 85, hsse: 90 },
    score: 91.5,
    tier: "Low",
    status: "Eligible",
    alerts: 0,
  },
  {
    id: "GRP-ID-2026-004",
    name: "Meridian LNG Supply Corp.",
    npwp: "US-DE-8829104",
    category: "Hydro",
    scheme: "Kontrak Jangka Panjang / LNG SPA",
    jurisdiction: "Amerika Serikat (NY)",
    domains: { legal: 76, ubo: 74, fin: 79, rep: 72, ops: 75, hsse: 78 },
    score: 75.8,
    tier: "Medium",
    status: "Conditional",
    alerts: 0,
  },
  {
    id: "GRP-ID-2026-005",
    name: "PT Rekayasa Infrastruktur Utama",
    npwp: "02.441.789.8-054.000",
    category: "Non-Hydro",
    scheme: "EPC & Fasilitas Penyimpanan PLB",
    jurisdiction: "Indonesia",
    domains: { legal: 74, ubo: 78, fin: 66, rep: 75, ops: 71, hsse: 70 },
    score: 72.1,
    tier: "Medium",
    status: "Conditional",
    alerts: 0,
  },
  {
    id: "GRP-ID-2026-006",
    name: "Vanguard Maritime Bunkering Ltd.",
    npwp: "UK-CH-11092831",
    category: "Hydro",
    scheme: "Charter Vessel & KPBPB Batam",
    jurisdiction: "Inggris / Uni Eropa",
    domains: { legal: 58, ubo: 50, fin: 61, rep: 52, ops: 64, hsse: 60 },
    score: 57.2,
    tier: "High",
    status: "Hold",
    alerts: 1,
  },
];

export const MERGED_SAMUDERA_ENTITY: Counterparty = {
  id: "GRP-ID-2026-007",
  name: "PT Energi Samudera Raya (Merged KPI/PPN/PIS)",
  npwp: "01.842.991.4-091.000",
  category: "Hydro",
  scheme: "Charter Vessel & Distribusi BBM",
  jurisdiction: "Indonesia",
  domains: { legal: 82, ubo: 85, fin: 78, rep: 80, ops: 84, hsse: 81 },
  score: 81.7,
  tier: "Low",
  status: "Eligible",
  alerts: 0,
};

export const QUERY_PRESETS: Record<"clean" | "pep" | "blu", ScreeningResult> = {
  clean: {
    name: "PT Nusantara Energi Mandiri",
    reg: "01.992.410.5-091.000",
    ubo: "Budi Santoso (WNI - Non-PEP)",
    category: "Hydro",
    scheme: "Penyimpanan Komoditas PLB",
    jurisdiction: "Indonesia",
    badge: "VERIFIED CLEAN (0 Hits)",
    badgeTone: "emerald",
    cards: [
      {
        title: "Ditjen AHU & OSS RBA",
        status: "Aktif & Sesuai",
        color: "emerald",
        iconName: "building",
        detail:
          "Akta perubahan terakhir terverifikasi. NIB & Izin Usaha Niaga Migas berlaku hingga 2029.",
      },
      {
        title: "PPATK (UBO & PEP Screening)",
        status: "Clear (Non-PEP)",
        color: "emerald",
        iconName: "shield",
        detail:
          "Pemilik Manfaat Akhir (UBO) teridentifikasi 100% tanpa afiliasi PEP atau daftar pantauan PPATK.",
      },
      {
        title: "OFAC / EU / UN Sanctions",
        status: "0 Match Found",
        color: "emerald",
        iconName: "globe",
        detail:
          "Tidak ditemukan pada daftar sanksi internasional maupun entitas terlarang.",
      },
      {
        title: "NLP Adverse Media & CSMS",
        status: "Sentimen Positif",
        color: "emerald",
        iconName: "newspaper",
        detail:
          "Skor CSMS High Risk Pass (88.5). Tidak ada pemberitaan sengketa atau pencemaran lingkungan.",
      },
    ],
    domains: { legal: 90, ubo: 92, fin: 85, rep: 89, ops: 86, hsse: 88 },
  },
  pep: {
    name: "Caspian Petro Trading Pte. Ltd.",
    reg: "SG-UEN-201908442K",
    ubo: "Viktor Sokolov",
    category: "Hydro",
    scheme: "Impor Crude & Produk BBM",
    jurisdiction: "Singapura / Inggris",
    badge: "HIGH RISK ALERT (2 Hits)",
    badgeTone: "red",
    cards: [
      {
        title: "ACRA Singapore & Corporate Registry",
        status: "Aktif (Struktur Berlapis)",
        color: "amber",
        iconName: "alert",
        detail:
          "Terdaftar di Singapura, namun 65% saham dimiliki holding company di yurisdiksi offshore.",
      },
      {
        title: "PPATK & Global PEP Screening",
        status: "PEP HIT DETECTED",
        color: "red",
        iconName: "shield",
        detail:
          "UBO (Viktor Sokolov) terdeteksi memiliki keterkaitan keluarga dengan pejabat sektor energi asing (Foreign PEP).",
      },
      {
        title: "OFAC / EU / UN Sanctions",
        status: "Secondary Watchlist",
        color: "red",
        iconName: "ban",
        detail:
          "Terdapat 1 peringatan terkait transaksi kapal tanker dalam daftar pantauan maritim EU.",
      },
      {
        title: "NLP Adverse Media & Litigasi",
        status: "2 Berita Negatif",
        color: "amber",
        iconName: "newspaper",
        detail:
          "Terdeteksi sengketa keterlambatan pengiriman kargo pada 2024 di arbitrase Singapura.",
      },
    ],
    domains: { legal: 62, ubo: 42, fin: 70, rep: 48, ops: 68, hsse: 65 },
  },
  blu: {
    name: "BLU Lemigas (Kementerian ESDM)",
    reg: "00.129.883.2-012.000",
    ubo: "Entitas Pemerintah (RI)",
    category: "Hydro",
    scheme: "Kerja Sama BLU (Perpres 107/2026)",
    jurisdiction: "Indonesia",
    badge: "GOVERNMENT / BLU VERIFIED",
    badgeTone: "cyan",
    cards: [
      {
        title: "Kemenkeu & Dasar Hukum BLU",
        status: "Terverifikasi Perpres",
        color: "emerald",
        iconName: "landmark",
        detail:
          "Satker Badan Layanan Umum resmi di bawah Kementerian ESDM sesuai Perpres 26 & 107/2026.",
      },
      {
        title: "Tata Kelola & UBO Screening",
        status: "Entitas Negara",
        color: "emerald",
        iconName: "shield",
        detail:
          "Dikecualikan dari UBO swasta; tunduk pada audit BPK dan pengawasan internal Kementerian.",
      },
      {
        title: "Sanctions & Compliance",
        status: "Clear",
        color: "emerald",
        iconName: "globe",
        detail:
          "Bebas dari sanksi internasional; memenuhi syarat pengadaan ketahanan energi nasional.",
      },
      {
        title: "Kapasitas Teknis & Lab",
        status: "Tersertifikasi ISO",
        color: "emerald",
        iconName: "flask",
        detail:
          "Memiliki kapabilitas pengujian mutu BBM/Crude serta tata kelola kerja sama G2G/B2G.",
      },
    ],
    domains: { legal: 95, ubo: 96, fin: 88, rep: 94, ops: 85, hsse: 90 },
  },
};

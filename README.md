# Pertamina Enterprise TPRM — CRBDD & ICRAM v2.0

Aplikasi web Next.js (App Router, TypeScript, Tailwind CSS) untuk **Counterparty Risk-Based Due Diligence (CRBDD)** dan **Integrated Contract Risk Assessment & Mitigation (ICRAM v2.0)**.

## Modul Utama

1. **Katalog Counterparty (CRBDD):** KPI ringkasan, simulator *Entity Resolution* lintas Subholding (KPI, PPN, PIS), pencarian & filter kategori/tier, serta skor 6 domain Fuzzy AHP.
2. **Query Data Eksternal & API:** Skenario preset (*Entitas Bersih*, *Hit PEP & Sanksi*, *Skema BLU*), konektor API (Ditjen AHU/OSS, PPATK, OFAC/EU/UN, NLP Adverse Media), dan *Audit Trail JSON* sesuai UU PDP (PII masked) melalui endpoint `POST /api/screening`.
3. **Advisor & Scoring Engine:** Penilaian 6 aspek kontraktual ICRAM v2.0, pilihan skema Perpres 26 & 107/2026, *Risk Treatment Library* dengan aturan *No Double-Counting*, matriks *Heatmap 5×5* (Inherent vs Target Residual), dan rekomendasi klausul otomatis.
4. **Skema Database (ERD & DDL):** Diagram 7 tabel PostgreSQL + `pgvector`, kamus data interaktif, dan ekspor script DDL SQL.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Build & Deploy Produksi

Konfigurasi menggunakan `output: "standalone"` pada `next.config.ts` sehingga siap dideploy ke Vercel, Node.js server, maupun container (Docker / Cloud Run / Kubernetes).

### Node.js Standalone

```bash
npm run build
npm run start
```

### Docker

```bash
docker build -t pertamina-tprm-dashboard .
docker run -p 3000:3000 pertamina-tprm-dashboard
```

Endpoint health check tersedia di `GET /api/health`.

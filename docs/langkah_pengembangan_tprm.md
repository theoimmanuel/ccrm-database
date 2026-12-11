# Langkah Pengembangan Enterprise TPRM, CRBDD & ICRAM v2.0

Dari purwarupa (satu file HTML, data simulasi) menuju sistem produksi. Durasi adalah estimasi awal untuk dibahas bersama Pak Guntur dan tim PSE UGM.

| Tahap | Estimasi | Kriteria selesai |
|---|---|---|
| 0. Validasi kebutuhan | 2–3 minggu | Alur dan aturan skor disetujui |
| 1. Fondasi data | 4 minggu | Master data bersih dan dapat diaudit |
| 2. Scoring engine | 4–6 minggu | Hasil sama dengan hitungan manual pakar |
| 3. Integrasi eksternal | 6–8 minggu | Sumber prioritas tersambung resmi |
| 4. Aplikasi web | 6 minggu (paralel) | Lulus uji pengguna |
| 5. AI Dispute Knowledge Base | 4 minggu | Jawaban menyertakan sumber |
| 6. Keamanan, UAT, pilot | 4–6 minggu | Tidak ada temuan kritis terbuka |

## 0. Validasi kebutuhan
- [ ] Tetapkan pemilik proses, peran pengguna, dan alur persetujuan.
- [ ] Legal memverifikasi rujukan Perpres 26 & 107/2026 serta 15 aspek kontraktual.
- [ ] Sepakati bobot Fuzzy AHP 6 domain, ambang tier, dan aturan tanpa double counting.

## 1. Fondasi data
- [ ] Terapkan 7 tabel PostgreSQL dengan migrasi berversi.
- [ ] Susun aturan entity resolution (NPWP, nomor registrasi, alias) lintas KPI, PPN, PIS.
- [ ] Penggabungan data ambigu wajib ditinjau manusia dan dapat dibatalkan.

## 2. Scoring engine
- [ ] Pindahkan logika skor dari JavaScript ke layanan backend (mis. FastAPI).
- [ ] Simpan versi bobot dan aturan pada setiap hasil penilaian.
- [ ] Buat unit test dari kasus yang dihitung pakar.

## 3. Integrasi eksternal
- [ ] Urus izin dan perjanjian akses Ditjen AHU, OSS, dan PPATK; akses API belum tentu tersedia.
- [ ] Hubungkan daftar sanksi OFAC, EU, UN, lalu adverse media (NLP).
- [ ] Tambahkan antrean, retry, cache, dan penanganan sumber tidak tersedia.

## 4. Aplikasi web
- [ ] Bangun 4 modul (Katalog, Query, Advisor, Skema khusus admin).
- [ ] Uji kegunaan dengan 5–8 pengguna: cari vendor, nilai kontrak, simpan hasil.
- [ ] Ganti CDN Tailwind dengan build produksi.

## 5. AI Dispute Knowledge Base
- [ ] Kumpulkan dan klasifikasikan dokumen sengketa; terapkan `pgvector`.
- [ ] Batasi akses per dokumen; rekomendasi klausul tetap disetujui Legal.

## 6. Keamanan, UAT, dan pilot
- [ ] SSO, RBAC, enkripsi, masking PII sesuai UU PDP, dan audit log.
- [ ] Sanitasi semua input dan output (purwarupa memakai `innerHTML`), lalu penetration test.
- [ ] Pilot pada satu Subholding sebelum diperluas.

## Keputusan yang perlu diambil
1. Subholding mana untuk pilot?
2. Siapa yang berwenang mengubah bobot skor dan menggabungkan entitas?
3. Hosting on-premise atau cloud, dan di mana data disimpan?

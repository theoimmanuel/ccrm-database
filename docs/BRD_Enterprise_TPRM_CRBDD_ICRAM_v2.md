# Business Requirement Document (BRD)
## Pertamina Enterprise TPRM — CRBDD & ICRAM v2.0

| Metadata | Detail |
|---|---|
| **Document Title** | Business Requirement Document — Enterprise Third-Party Risk Management (TPRM), CRBDD & ICRAM v2.0 |
| **Organization** | PT Pertamina (Persero) — Direktorat Risk Management (CCRM) & Pusat Studi Energi (PSE) UGM |
| **Version** | 1.0 (Aligned with Web App Prototype v2.0) |
| **Date** | 2026-12-11 |
| **Regulatory Basis** | Perpres No. 26/2026, Perpres No. 107/2026, UU No. 27/2022 (UU PDP), UU No. 16/2025 (Business Judgment Rule), UU No. 24/2009, UU No. 30/1999 |

---

## 1. Executive Summary

Pertamina Group operates across multiple Subholdings and subsidiaries (including KPI, PPN, PIS, and APFS) that engage third-party counterparties for hydrocarbon (Hydro) and non-hydrocarbon (Non-Hydro) contracts. Historically, counterparty data, due diligence (CRBDD), and contractual risk assessments (ICRAM) have been managed across fragmented Subholding systems, creating duplicate vendor records, inconsistent risk scoring, and manual contract review bottlenecks.

The **Enterprise TPRM (CRBDD & ICRAM v2.0)** web application establishes a centralized, auditable platform that:
1. Consolidates counterparty master data into a single **Group Counterparty ID** (`GRP-ID-YYYY-NNN`) via Entity Resolution.
2. Integrates external regulatory and risk-intelligence screening (Ditjen AHU, OSS RBA, PPATK, OFAC/EU/UN Sanctions, NLP Adverse Media & CSMS).
3. Automates **CRBDD 6-domain Fuzzy AHP scoring** and feeds it directly into **ICRAM v2.0 contractual risk assessment** (5×5 BUMN Risk Matrix, *No Double-Counting* risk treatment, and clause recommendations).
4. Provides a PostgreSQL + `pgvector` data foundation supporting an **AI Dispute Knowledge Base** for historical contract dispute lessons learned.

---

## 2. Business Objectives & Problem Statement

### 2.1 Current Pain Points
- **Fragmented Vendor Master Data:** The same counterparty appears under different name/NPWP formats across `DMUT-KPI`, `VENDOR-PPN`, and `CHARTER-PIS`, leading to blind spots in group-wide exposure and conflicts of interest.
- **Manual & Siloed Screening:** Checking AHU/OSS, PPATK (UBO/PEP), global sanctions, and adverse media is time-consuming and lacks a standardized, UU PDP-compliant audit trail.
- **Disconnected Counterparty & Contract Risk:** Counterparty due diligence ratings are not systematically linked to contractual risk probability, and risk mitigation treatments risk double-counting.
- **Regulatory Alignment:** New procurement and energy-resilience schemes under **Perpres No. 26/2026** and **Perpres No. 107/2026** (e.g., direct crude/BBM imports, BLU Lemigas cooperation, KPBPB/PLB storage, emergency procurement) require tailored contractual risk controls.

### 2.2 Target Business Outcomes
- **Single Source of Truth:** 100% of active counterparties mapped to a unique `group_counterparty_id`.
- **Standardized Risk Scoring:** Reproducible Fuzzy AHP and ICRAM v2.0 calculations with versioned weights and rules.
- **Faster Contract Turnaround:** Automated clause and governance recommendations aligned with BUMN risk limits and Business Judgment Rule documentation.
- **Regulatory & Privacy Compliance:** Built-in PII masking and audit logging aligned with UU No. 27/2022 (UU PDP).

---

## 3. Scope

### 3.1 In Scope
- Centralized Counterparty Catalog & KPI Dashboard (CRBDD).
- Entity Resolution & Deduplication workflow across Subholding source systems (KPI, PPN, PIS).
- External Screening API Gateway & Audit Trail logging.
- CRBDD + ICRAM v2.0 Advisor & Scoring Engine (6 CRBDD domains, Perpres 26 & 107/2026 schemes, contractual aspects, Risk Treatment Library, 5×5 BUMN heatmap, and clause recommendations).
- PostgreSQL 16 + `pgvector` relational schema (7 core tables) and AI Dispute Knowledge Base.
- Role-Based Access Control (RBAC), SSO integration, and UU PDP compliance controls.

### 3.2 Out of Scope (Initial Pilot)
- Full ERP/SAP procurement payment execution (the platform provides eligibility status and risk ratings to upstream/downstream systems).
- Autonomous legal sign-off without human Legal/Risk review (all AI or rule-based clause recommendations require Legal approval).

---

## 4. Stakeholders & User Roles (RBAC)

| Role | Responsibilities | Key Permissions |
|---|---|---|
| **Maker (Procurement / Business Unit)** | Initiates counterparty onboarding, runs external screening queries, drafts ICRAM assessments. | Read catalog, execute screening, create/edit draft assessments. |
| **Checker (Risk Management / CCRM)** | Reviews CRBDD 6-domain evidence, validates Entity Resolution merges, verifies Risk Treatment evidence. | Review & verify assessments, approve/reject ambiguous entity merges. |
| **Approver (Risk Committee / SteerCo)** | Makes final `Hold` / `Conditional` / `Eligible` escalation decisions above risk limits. | Approve final tiering/status, override with documented justification. |
| **Legal Counsel** | Validates Perpres 26 & 107/2026 schemes, 15 contractual aspects, and fallback clauses from Dispute Knowledge Base. | Approve recommended clauses, manage Dispute Knowledge Base entries. |
| **Data Steward / Admin** | Manages Fuzzy AHP weight versions, master data governance, and system configuration. | Configure versioned scoring weights (with governance approval), manage RBAC. |
| **Auditor / Compliance** | Reviews immutable screening logs, score history, and UU PDP compliance. | Read-only access to audit trails, masked PII views, and versioned results. |

---

## 5. Functional Requirements

### 5.1 Module 1 — Katalog Counterparty & Entity Resolution (CRBDD)
- **FR-1.1 Centralized Catalog:** Display all counterparties with `group_counterparty_id`, legal entity name, encrypted/masked NPWP or foreign registration ID, business category (`Hydro` / `Non-Hydro`), Perpres scheme, jurisdiction, 6-domain scores, Fuzzy AHP composite score, Risk Tier (`Low`, `Medium`, `High`), and Decision Status (`Eligible`, `Conditional`, `Hold`, `Reject`).
- **FR-1.2 KPI Summary:** Real-time summary cards for Total Counterparties, Risk Tier Distribution, Average CRBDD Score (vs. Eligible threshold `>= 75.0`), and Continuous Monitoring Alerts (PEP/UBO hits & adverse media).
- **FR-1.3 Search & Filtering:** Filter catalog by keyword (name, Group ID, NPWP, scheme), business category, and risk tier, with a one-click filter reset.
- **FR-1.4 Entity Resolution & Deduplication:** Match duplicate vendor records across Subholding databases (`DMUT-KPI`, `VENDOR-PPN`, `CHARTER-PIS`) using deterministic keys (NPWP/AHU) and fuzzy name similarity (e.g., Levenshtein). Ambiguous merges **must** require human review and support rollback/unmerge.
- **FR-1.5 Advisor Handoff:** Allow users to open any counterparty directly in the ICRAM v2.0 Advisor module.

### 5.2 Module 2 — External Data Integration & Screening Gateway
- **FR-2.1 Multi-Source Screening:** Query external intelligence sources by entity name, NPWP/registration number, and UBO/director name across:
  1. Ditjen AHU & OSS RBA (corporate registry & business licenses)
  2. PPATK (UBO transparency & PEP screening)
  3. OFAC / EU / UN Sanctions lists
  4. NLP Adverse Media & CSMS
- **FR-2.2 Connector Controls & Resilience:** Support toggling individual connectors and gracefully handle unavailable external APIs using queues, retries, and cached responses.
- **FR-2.3 Structured Evidence & Audit Trail:** Present domain screening cards (`emerald` / `amber` / `red`) and a standardized JSON audit payload (`external_screening_logs`) with PII masked per UU No. 27/2022 (UU PDP).
- **FR-2.4 Scoring Engine Bridge:** Map screening results into the 6 CRBDD domain scores, compute the preliminary Fuzzy AHP score, and push the entity to the Advisor module.

### 5.3 Module 3 — Advisor & Scoring Engine (CRBDD + ICRAM v2.0)
- **FR-3.1 CRBDD Fuzzy AHP Calculation:** Compute composite score (0–100) using configurable, versioned domain weights (baseline: Legal `20%`, UBO/PEP `20%`, Financial `15%`, Reputation `15%`, Operational `15%`, ESG/HSSE `15%`).
- **FR-3.2 CRBDD-to-ICRAM Probability Mapping:** Automatically convert CRBDD composite score into Inherent Probability (`P1`–`P5`):
  - `>= 85` → `P1`, `>= 75` → `P2`, `>= 65` → `P3`, `>= 55` → `P4`, `< 55` → `P5`.
- **FR-3.3 Regulatory Scheme Selection:** Support Perpres 26 & 107/2026 procurement schemes (`impor_langsung`, `blu_lemigas`, `kpbpb_plb`, `lng_jangka_panjang`, `keadaan_mendesak`) with scheme-specific risk guidance.
- **FR-3.4 Contractual Aspect Exposure:** Evaluate contractual aspects (scale `1–5`), including ICRAM v2.0 additions: Governing Law & Jurisdiction, Anti-Corruption/Sanctions/UBO, Damage/Liability Cap & Indemnities, Price Adjustment & Commerciality, HSSE & CSMS, and Exit Clause/Force Majeure/Dispute (expanding to all 15 contractual aspects in production).
- **FR-3.5 Risk Treatment & No Double-Counting Rule:** Allow selection of `Reduce (Klausul)`, `Share (Jaminan)`, `Share (Asuransi)`, and `Avoid / Hold`. Enforce the *No Double-Counting* rule so overlapping impact-sharing instruments do not artificially stack risk reductions.
- **FR-3.6 5×5 BUMN Risk Heatmap & Recommendations:** Render Inherent Risk (`P × D`) and Target Residual Risk on a 5×5 matrix, determine decision status (`ELIGIBLE TO PROCEED`, `CONDITIONAL APPROVAL`, `HOLD / ESCALATE STEERCO`), generate clause recommendations, and save updated status back to the Master Catalog.
- **FR-3.7 Versioning & Auditability:** Persist the exact weight version and rule version with every saved assessment.

### 5.4 Module 4 — Database Architecture & AI Dispute Knowledge Base
- **FR-4.1 Relational Schema (7 Core Tables):** Implement PostgreSQL 16 schema `tprm_ccrm`:
  1. `master_counterparty`
  2. `counterparty_alias_mapping`
  3. `crbdd_assessment_6domain`
  4. `external_screening_logs`
  5. `icram_contract_assessment`
  6. `icram_risk_treatment`
  7. `dispute_knowledge_base` (with `pgvector` `VECTOR(1536)` embeddings)
- **FR-4.2 AI Dispute Knowledge Base (RAG):** Store anonymized historical dispute lessons learned (arbitration seat, governing law, root-cause clause, fallback clause) with vector similarity search. Answers **must** cite source documents, enforce document-level access control, and require Legal approval before clause adoption.

---

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Security & Privacy** | SSO authentication, RBAC authorization, TLS in transit, encryption at rest for sensitive identifiers (`tax_id_npwp`), UU PDP PII masking, immutable audit logs, full input/output sanitization (XSS prevention), and pre-production penetration testing. |
| **Reliability & Resilience** | Queueing, retry with backoff, and caching for external APIs; graceful degradation when external sources are offline. |
| **Maintainability & Auditability** | Backend scoring service (e.g., FastAPI or Next.js server services) separated from UI; unit tests validated against expert-calculated reference cases; versioned database migrations. |
| **Usability & Accessibility** | Guided 4-step workflow, keyboard navigation, responsive layout across desktop/tablet, accessible contrast, and clear Indonesian domain terminology. |
| **Deployability** | Containerized standalone Next.js build (`output: "standalone"`) with `/api/health` probe for on-premise or cloud deployment. |

---

## 7. Implementation Roadmap & Release Criteria

Aligned with [langkah_pengembangan_tprm.md](file:///d:/Documents/Sanyoto%20TI/Projects/ccrm-database/langkah_pengembangan_tprm.md):

| Phase | Est. Duration | Exit / Completion Criteria |
|---|---|---|
| **0. Validasi Kebutuhan** | 2–3 weeks | Process owners, RBAC roles, approval flows, Perpres 26 & 107/2026 legal alignment, 15 contractual aspects, Fuzzy AHP weights, and No Double-Counting rules signed off. |
| **1. Fondasi Data** | 4 weeks | 7 PostgreSQL tables deployed with versioned migrations; Entity Resolution rules across KPI/PPN/PIS operational with human review & rollback. |
| **2. Scoring Engine** | 4–6 weeks | Scoring logic running on backend service with versioned weights/rules; unit tests match expert manual calculations. |
| **3. Integrasi Eksternal** | 6–8 weeks | Official access/agreements for Ditjen AHU, OSS, PPATK; OFAC/EU/UN & adverse media connected; queue/retry/cache/fallback verified. |
| **4. Aplikasi Web** | 6 weeks (parallel) | All 4 modules (Catalog, Query, Advisor, Admin Schema) built with production styling; usability tested with 5–8 target users. |
| **5. AI Dispute Knowledge Base** | 4 weeks | Dispute documents classified and indexed in `pgvector`; answers include source citations; document-level access control enforced. |
| **6. Keamanan, UAT & Pilot** | 4–6 weeks | SSO, RBAC, PII masking, audit log, and pentest passed with zero open critical findings; pilot launched on one Subholding. |

---

## 8. Open Decisions Required Before Production

1. **Pilot Scope:** Which Subholding will serve as the initial pilot?
2. **Governance Authority:** Which roles/committees are authorized to modify Fuzzy AHP scoring weights and approve ambiguous entity merges?
3. **Hosting & Data Residency:** Will production hosting be on-premise or cloud, and where will the database be domiciled to satisfy internal security and UU PDP requirements?

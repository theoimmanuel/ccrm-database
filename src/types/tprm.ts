export type RiskTier = "High" | "Medium" | "Low";
export type DecisionStatus = "Eligible" | "Conditional" | "Hold" | "Reject";
export type BusinessCategory = "Hydro" | "Non-Hydro";

export interface DomainScores {
  legal: number;
  ubo: number;
  fin: number;
  rep: number;
  ops: number;
  hsse: number;
}

export interface Counterparty {
  id: string;
  name: string;
  npwp: string;
  category: BusinessCategory;
  scheme: string;
  jurisdiction: string;
  domains: DomainScores;
  score: number;
  tier: RiskTier;
  status: DecisionStatus;
  alerts: number;
}

export type PerpresScheme =
  | "impor_langsung"
  | "blu_lemigas"
  | "kpbpb_plb"
  | "lng_jangka_panjang"
  | "keadaan_mendesak";

export interface ContractualAspectScores {
  law: number;
  integrity: number;
  liability: number;
  price: number;
  hsse: number;
  exit: number;
}

export interface RiskTreatments {
  reduceClause: boolean;
  shareBond: boolean;
  shareInsurance: boolean;
  avoid: boolean;
}

export type CardTone = "emerald" | "amber" | "red";

export interface ScreeningCard {
  title: string;
  status: string;
  color: CardTone;
  iconName: "building" | "shield" | "globe" | "newspaper" | "landmark" | "flask" | "ban" | "alert";
  detail: string;
}

export interface ScreeningResult {
  name: string;
  reg: string;
  ubo: string;
  category: BusinessCategory;
  scheme: string;
  jurisdiction: string;
  badge: string;
  badgeTone: "emerald" | "amber" | "red" | "cyan";
  cards: ScreeningCard[];
  domains: DomainScores;
  timestamp?: string;
  transactionId?: string;
}

export interface AdvisorRecommendation {
  title: string;
  tag: string;
  color: "red" | "amber" | "cyan" | "emerald";
  text: string;
}

export interface SchemaColumn {
  name: string;
  type: string;
  key: string;
  desc: string;
}

export interface SchemaTableDefinition {
  key: string;
  label: string;
  badge: string;
  badgeTone: "blue" | "purple" | "emerald" | "amber" | "red" | "cyan";
  desc: string;
  summaryColumns: { role: "PK" | "FK" | "--"; label: string }[];
  columns: SchemaColumn[];
  ddl: string;
  colSpan?: number;
}

export type TabId = "catalog" | "query" | "advisor" | "schema";

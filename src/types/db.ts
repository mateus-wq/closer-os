/**
 * Tipos do schema do banco (alinhado com 05-arquitetura.md).
 * Quando o schema Supabase estiver no ar, podemos gerar com `supabase gen types typescript`.
 */

export type DealStage =
  | "lead"
  | "qualif"
  | "apresentado"
  | "negociacao"
  | "fechado_ganho"
  | "fechado_perdido";

export type Plan = "trial" | "solo" | "pro";

export type CommissionStatus = "pending" | "confirmed" | "paid";

export interface User {
  id: string;
  email: string;
  name: string | null;
  plan: Plan;
  created_at: string;
}

export interface Workspace {
  id: string;
  user_id: string;
  mentor_name: string;
  commission_pct: number;
  brand_color: string | null;
  whatsapp_session_id: string | null;
  created_at: string;
}

export interface Contact {
  id: string;
  workspace_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  source: string | null;
  tags: string[];
  created_at: string;
}

export interface Deal {
  id: string;
  workspace_id: string;
  contact_id: string;
  value: number;
  stage: DealStage;
  commission_pct_override: number | null;
  next_follow_up_at: string | null;
  last_contact_at: string | null;
  ai_priority_score: number;
  notes: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  deal_id: string;
  direction: "in" | "out";
  content: string;
  media_url: string | null;
  created_at: string;
}

export interface CallTranscript {
  id: string;
  deal_id: string;
  audio_url: string;
  transcript_text: string;
  objections: string[];
  next_actions: string[];
  duration_s: number;
  created_at: string;
}

export interface CommissionEntry {
  id: string;
  workspace_id: string;
  deal_id: string;
  amount: number;
  status: CommissionStatus;
  month: string; // YYYY-MM
  created_at: string;
}

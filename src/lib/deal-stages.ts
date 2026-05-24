import type { DealStage } from "@/types/db";

export type StageConfig = {
  id: DealStage;
  label: string;
  shortLabel: string;
  hsl: string; // pra usar inline em estilo dinâmico
  description: string;
  isTerminal: boolean;
};

export const DEAL_STAGES: StageConfig[] = [
  {
    id: "lead",
    label: "Lead",
    shortLabel: "Lead",
    hsl: "215 20% 65%",
    description: "Acabou de chegar",
    isTerminal: false
  },
  {
    id: "qualif",
    label: "Qualificação",
    shortLabel: "Qualif",
    hsl: "210 100% 70%",
    description: "Avaliando fit",
    isTerminal: false
  },
  {
    id: "apresentado",
    label: "Apresentado",
    shortLabel: "Apres",
    hsl: "260 80% 70%",
    description: "Já viu a oferta",
    isTerminal: false
  },
  {
    id: "negociacao",
    label: "Negociação",
    shortLabel: "Negoc",
    hsl: "32 100% 60%",
    description: "Fechando objeções",
    isTerminal: false
  },
  {
    id: "fechado_ganho",
    label: "Fechado · Ganho",
    shortLabel: "Ganho",
    hsl: "150 80% 55%",
    description: "Vendeu — comissão gerada automaticamente",
    isTerminal: true
  },
  {
    id: "fechado_perdido",
    label: "Fechado · Perdido",
    shortLabel: "Perdido",
    hsl: "0 60% 55%",
    description: "Não rolou",
    isTerminal: true
  }
];

export const STAGE_BY_ID: Record<DealStage, StageConfig> = Object.fromEntries(
  DEAL_STAGES.map((s) => [s.id, s])
) as Record<DealStage, StageConfig>;

export const ACTIVE_STAGES: DealStage[] = DEAL_STAGES.filter(
  (s) => !s.isTerminal
).map((s) => s.id);

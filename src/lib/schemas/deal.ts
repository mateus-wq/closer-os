import { z } from "zod";

export const DEAL_STAGE_SCHEMA = z.enum([
  "lead",
  "qualif",
  "apresentado",
  "negociacao",
  "fechado_ganho",
  "fechado_perdido"
]);

const optionalNumber = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === "" || v == null) return null;
    const n = typeof v === "string" ? Number(v) : v;
    return Number.isFinite(n) ? n : null;
  });

const optionalString = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => (v == null || (typeof v === "string" && v.trim() === "") ? null : (v as string).trim()));

const optionalIsoDate = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (!v || (typeof v === "string" && v.trim() === "")) return null;
    // input type=datetime-local manda "YYYY-MM-DDTHH:mm" — vira ISO
    const s = String(v);
    const date = new Date(s);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  });

export const dealCreateSchema = z.object({
  workspace_id: z.string().uuid("workspace inválido"),
  contact_id: z.string().uuid("Selecione um contato"),
  value: z.coerce
    .number({ message: "Valor inválido" })
    .min(0, "Valor não pode ser negativo")
    .max(10_000_000, "Valor muito alto"),
  stage: DEAL_STAGE_SCHEMA.default("lead"),
  commission_pct_override: optionalNumber.pipe(
    z
      .number()
      .min(0)
      .max(100)
      .nullable()
      .optional()
  ),
  next_follow_up_at: optionalIsoDate,
  notes: optionalString
});

export const dealUpdateSchema = dealCreateSchema.partial().extend({
  id: z.string().uuid()
});

export const dealStageSchema = z.object({
  id: z.string().uuid(),
  stage: DEAL_STAGE_SCHEMA
});

export type DealCreateInput = z.infer<typeof dealCreateSchema>;
export type DealUpdateInput = z.infer<typeof dealUpdateSchema>;

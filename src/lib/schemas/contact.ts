import { z } from "zod";

/**
 * Schemas Zod para contatos.
 * Validação compartilhada entre client (form) e server (action).
 */

const optionalString = z
  .string()
  .trim()
  .max(255)
  .optional()
  .nullable()
  .or(z.literal(""))
  .transform((v) => (v === "" || v == null ? null : v));

export const contactCreateSchema = z.object({
  workspace_id: z.string().uuid("workspace inválido"),
  name: z
    .string()
    .trim()
    .min(1, "Nome é obrigatório")
    .max(120, "Nome muito longo"),
  phone: optionalString,
  email: z
    .string()
    .trim()
    .email("Email inválido")
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((v) => (v === "" || v == null ? null : v)),
  source: optionalString,
  tags: z.array(z.string().trim().min(1)).max(20).default([])
});

export const contactUpdateSchema = contactCreateSchema
  .partial()
  .extend({
    id: z.string().uuid()
  });

export type ContactCreateInput = z.infer<typeof contactCreateSchema>;
export type ContactUpdateInput = z.infer<typeof contactUpdateSchema>;

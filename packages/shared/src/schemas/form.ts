import { z } from "zod";
import { FIELD_TYPES } from "../fields/registry";

export const formFieldSchema = z.object({
  id: z.string().optional(),
  fieldKey: z.string().regex(/^[a-zA-Z0-9_]+$/),
  type: z.enum(FIELD_TYPES as [string, ...string[]]),
  pageIndex: z.number().int().min(0).default(0),
  sortOrder: z.number().int().min(0).default(0),
  label: z.string().max(500),
  sublabel: z.string().max(500).nullish(),
  placeholder: z.string().max(200).nullish(),
  isRequired: z.boolean().default(false),
  isHidden: z.boolean().default(false),
  isReadonly: z.boolean().default(false),
  config: z.record(z.unknown()).default({}),
});

export const conditionRuleSchema = z.object({
  fieldKey: z.string(),
  operator: z.enum([
    "equals",
    "notEquals",
    "contains",
    "notContains",
    "startsWith",
    "endsWith",
    "isEmpty",
    "isFilled",
    "greaterThan",
    "lessThan",
    "before",
    "after",
  ]),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional(),
});

export const conditionActionSchema = z.object({
  action: z.enum(["SHOW", "HIDE", "REQUIRE", "UNREQUIRE", "ENABLE", "DISABLE", "CALCULATE", "SKIP_TO_PAGE", "HIDE_PAGE", "THANK_YOU", "EMAIL_TO"]),
  targetFieldKeys: z.array(z.string()).optional(),
  expression: z.string().max(1000).optional(),
  targetPage: z.number().int().min(0).optional(),
  targetUrl: z.string().url().optional(),
  message: z.string().max(5000).optional(),
  email: z.string().email().optional(),
});

export const conditionSchema = z.object({
  id: z.string(),
  type: z.enum(["SHOW_HIDE", "REQUIRE", "ENABLE", "CALCULATE", "SKIP_PAGE", "THANK_YOU", "EMAIL_ROUTE"]),
  matchType: z.enum(["ALL", "ANY"]).default("ALL"),
  rules: z.array(conditionRuleSchema),
  actions: z.array(conditionActionSchema).min(1),
  priority: z.number().int().default(0),
  isEnabled: z.boolean().default(true),
});

export const formSettingsSchema = z
  .object({
    submissionLimit: z.number().int().positive().nullish(),
    closeAt: z.string().datetime().nullish(),
    uniqueSubmission: z.enum(["OFF", "COOKIE", "IP"]).default("OFF"),
    passwordHash: z.string().nullish(),
    saveAndContinue: z.boolean().default(false),
    thankYou: z
      .object({
        type: z.enum(["MESSAGE", "REDIRECT"]).default("MESSAGE"),
        message: z.string().max(5000).default("Thank you! Your submission has been received."),
        redirectUrl: z.string().url().nullish(),
      })
      .default({}),
    hideBranding: z.boolean().default(false),
    customCss: z.string().max(50_000).nullish(),
  })
  .partial();

export const createFormSchema = z.object({
  title: z.string().trim().min(1, "Form title is required").max(200),
  layout: z.enum(["CLASSIC", "CARD"]).default("CLASSIC"),
  folderId: z.string().uuid().nullish(),
  templateSlug: z.string().nullish(),
});

/** Frozen snapshot stored in form_versions.schema_snapshot & form_templates. */
export const formSnapshotSchema = z.object({
  title: z.string(),
  description: z.string().nullish(),
  layout: z.enum(["CLASSIC", "CARD"]),
  fields: z.array(formFieldSchema),
  conditions: z.array(conditionSchema).default([]),
  settings: formSettingsSchema.default({}),
  themeTokens: z.record(z.unknown()).default({}),
});

export type FormFieldInput = z.infer<typeof formFieldSchema>;
export type ConditionInput = z.infer<typeof conditionSchema>;
export type FormSettings = z.infer<typeof formSettingsSchema>;
export type CreateFormInput = z.infer<typeof createFormSchema>;
export type FormSnapshot = z.infer<typeof formSnapshotSchema>;

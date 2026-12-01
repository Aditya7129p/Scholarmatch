import { z } from 'zod';

const nullableNumber = z.coerce.number().int().nonnegative().nullable();

const docSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  optional: z.boolean().default(false),
  categories: z.array(z.string().trim()).default([]),
});

const stepSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  link: z.string().trim().default(''),
  link_label: z.string().trim().default(''),
});

const warningSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  severity: z.enum(['info', 'warning', 'critical']).default('warning'),
});

const textItemSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
});

const nullableDate = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal('')])
  .nullable()
  .optional()
  .transform((value) => (value ? value : null));

export const scholarshipInputSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional().or(z.literal('')),
  provider: z.string().trim().default(''),
  level: z.enum(['Central', 'State', 'CSR']),
  award: z.string().trim().default(''),
  award_amount: nullableNumber.optional().nullable(),
  description: z.string().trim().default(''),
  course_levels: z.array(z.string().trim().min(1)).default([]),
  categories: z.array(z.string().trim().min(1)).default([]),
  income_max: nullableNumber.optional().nullable(),
  states: z.array(z.string().trim().min(1)).default([]),
  min_marks: z.coerce.number().int().min(0).max(100).nullable().optional(),

  required_documents: z.array(docSchema).default([]),
  steps: z.array(stepSchema).default([]),
  warnings: z.array(warningSchema).default([]),
  common_mistakes: z.array(textItemSchema).default([]),
  who_cannot_apply: z.array(textItemSchema).default([]),
  reference_links: z.array(z.object({
    title: z.string().trim().min(1),
    url: z.string().trim().default(''),
    description: z.string().trim().default(''),
  })).default([]),
  live_updates: z.array(z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().default(''),
    date: z.string().trim().default(''),
    status: z.enum(['info', 'warning', 'critical', 'resolved']).default('info'),
  })).default([]),
  custom_rules: z.record(z.array(z.string().trim())).default({}),

  portal_open_date: nullableDate,
  registration_deadline: nullableDate,
  college_submission_deadline: nullableDate,
  receiving_month: z.string().trim().default(''),

  official_url: z.union([z.string().trim().url(), z.literal('')]).default(''),
  application_window: z.string().trim().default(''),
  is_active: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export type ScholarshipInput = z.infer<typeof scholarshipInputSchema>;

export const quizOptionSchema = z.object({
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
  hint: z.string().trim().default(''),
  isCustom: z.boolean().default(false),
});

export const quizQuestionSchema = z.object({
  key: z.string().trim().regex(/^[a-zA-Z][a-zA-Z0-9_]*$/),
  title: z.string().trim().min(2),
  subtitle: z.string().trim().default(''),
  options: z.array(quizOptionSchema).min(1),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
  is_core: z.boolean().default(false),
});

export type QuizQuestionInput = z.infer<typeof quizQuestionSchema>;

export const updateSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().default(''),
  status: z.enum(['info', 'warning', 'critical', 'resolved']).default('info'),
  link: z.union([z.string().trim().url(), z.literal('')]).default(''),
  is_active: z.boolean().default(true),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  subject: z.string().trim().max(150).default('General enquiry'),
  message: z.string().trim().min(10).max(2000),
});

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

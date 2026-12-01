import { query } from './db';
import type { Scholarship } from './types';
import { slugify, type ScholarshipInput } from './validation';

const COLUMNS = [
  'slug', 'name', 'provider', 'level', 'award', 'award_amount', 'description',
  'course_levels', 'categories', 'income_max', 'states', 'min_marks',
  'required_documents', 'steps', 'warnings', 'common_mistakes', 'who_cannot_apply',
  'reference_links', 'live_updates', 'custom_rules',
  'portal_open_date', 'registration_deadline', 'college_submission_deadline', 'receiving_month',
  'official_url', 'application_window', 'is_active', 'featured',
] as const;

const JSON_COLUMNS = new Set([
  'required_documents', 'steps', 'warnings', 'common_mistakes',
  'who_cannot_apply', 'reference_links', 'live_updates', 'custom_rules',
]);

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_FIELDS = ['portal_open_date', 'registration_deadline', 'college_submission_deadline'] as const;

/** pg returns DATE as a local-midnight Date; normalise to YYYY-MM-DD for forms and display. */
function normalizeDates<T extends Scholarship | Record<string, unknown>>(row: T): T {
  for (const field of DATE_FIELDS) {
    const value = (row as Record<string, unknown>)[field];
    if (value instanceof Date) {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, '0');
      const day = String(value.getDate()).padStart(2, '0');
      (row as Record<string, unknown>)[field] = `${year}-${month}-${day}`;
    }
  }
  return row;
}

function toParams(input: ScholarshipInput, slug: string): unknown[] {
  const values: Record<string, unknown> = {
    slug,
    name: input.name,
    provider: input.provider ?? '',
    level: input.level,
    award: input.award ?? '',
    award_amount: input.award_amount ?? null,
    description: input.description ?? '',
    course_levels: input.course_levels ?? [],
    categories: input.categories ?? [],
    income_max: input.income_max ?? null,
    states: input.states ?? [],
    min_marks: input.min_marks ?? null,
    required_documents: input.required_documents ?? [],
    steps: input.steps ?? [],
    warnings: input.warnings ?? [],
    common_mistakes: input.common_mistakes ?? [],
    who_cannot_apply: input.who_cannot_apply ?? [],
    reference_links: input.reference_links ?? [],
    live_updates: input.live_updates ?? [],
    custom_rules: input.custom_rules ?? {},
    portal_open_date: input.portal_open_date ?? null,
    registration_deadline: input.registration_deadline ?? null,
    college_submission_deadline: input.college_submission_deadline ?? null,
    receiving_month: input.receiving_month ?? '',
    official_url: input.official_url ?? '',
    application_window: input.application_window ?? '',
    is_active: input.is_active ?? true,
    featured: input.featured ?? false,
  };

  return COLUMNS.map((column) =>
    JSON_COLUMNS.has(column) ? JSON.stringify(values[column]) : values[column]
  );
}

async function uniqueSlug(preferred: string): Promise<string> {
  const base = slugify(preferred) || 'scholarship';
  let candidate = base;
  let suffix = 2;
  while ((await query<{ id: string }>('select id from public.scholarships where slug = $1', [candidate])).length) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export async function listScholarships(): Promise<Scholarship[]> {
  const rows = await query<Scholarship>('select * from public.scholarships order by created_at desc, name asc');
  return rows.map(normalizeDates);
}

export async function getScholarship(id: string): Promise<Scholarship | null> {
  if (!UUID_PATTERN.test(id)) return null;
  const rows = await query<Scholarship>('select * from public.scholarships where id = $1', [id]);
  return rows[0] ? normalizeDates(rows[0]) : null;
}

export async function createScholarship(input: ScholarshipInput): Promise<Scholarship> {
  const slug = await uniqueSlug(input.slug || input.name);
  const placeholders = COLUMNS.map((_, index) => `$${index + 1}`).join(', ');
  const rows = await query<Scholarship>(
    `insert into public.scholarships (${COLUMNS.join(', ')}) values (${placeholders}) returning *`,
    toParams(input, slug)
  );
  return normalizeDates(rows[0]);
}

export async function updateScholarship(id: string, input: ScholarshipInput): Promise<Scholarship | null> {
  if (!UUID_PATTERN.test(id)) return null;
  const existing = await getScholarship(id);
  if (!existing) return null;

  const slug = input.slug || existing.slug;
  const assignments = COLUMNS.map((column, index) => `${column} = $${index + 1}`).join(', ');
  const rows = await query<Scholarship>(
    `update public.scholarships set ${assignments} where id = $${COLUMNS.length + 1} returning *`,
    [...toParams(input, slug), id]
  );
  return rows[0] ? normalizeDates(rows[0]) : null;
}

export async function deleteScholarship(id: string): Promise<boolean> {
  if (!UUID_PATTERN.test(id)) return false;
  const rows = await query<{ id: string }>('delete from public.scholarships where id = $1 returning id', [id]);
  return rows.length > 0;
}

export async function getStats(): Promise<Record<string, number>> {
  const rows = await query<Record<string, string>>(`select
      count(*) as total,
      count(*) filter (where is_active) as active,
      count(*) filter (where not is_active) as inactive,
      count(*) filter (where featured) as featured,
      count(*) filter (where level = 'Central') as central,
      count(*) filter (where level = 'State') as state,
      count(*) filter (where level = 'CSR') as csr,
      count(*) filter (where 'UG' = any(course_levels) or 'PG' = any(course_levels)) as college,
      count(*) filter (where array_length(course_levels, 1) > 0 and not ('UG' = any(course_levels) or 'PG' = any(course_levels))) as school
    from public.scholarships`);

  const row = rows[0] ?? {};
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, Number(value ?? 0)]));
}

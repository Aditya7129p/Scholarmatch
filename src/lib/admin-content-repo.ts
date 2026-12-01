import { query } from './db';
import type { ContactMessage, QuizQuestion, SiteUpdate } from './types';
import type { QuizQuestionInput } from './validation';
import type { z } from 'zod';
import type { updateSchema } from './validation';

type UpdateInput = z.infer<typeof updateSchema>;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validId = (id: string) => UUID_PATTERN.test(id);

function quizParams(input: QuizQuestionInput): unknown[] {
  return [
    input.key, input.title, input.subtitle,
    JSON.stringify(input.options), input.sort_order, input.is_active, input.is_core,
  ];
}

export async function listQuizQuestions(): Promise<QuizQuestion[]> {
  return query<QuizQuestion>('select * from public.quiz_questions order by sort_order asc, created_at asc');
}

export async function createQuizQuestion(input: QuizQuestionInput): Promise<QuizQuestion> {
  const rows = await query<QuizQuestion>(
    `insert into public.quiz_questions (key, title, subtitle, options, sort_order, is_active, is_core)
     values ($1, $2, $3, $4, $5, $6, $7) returning *`,
    quizParams(input)
  );
  return rows[0];
}

export async function updateQuizQuestion(id: string, input: QuizQuestionInput): Promise<QuizQuestion | null> {
  if (!validId(id)) return null;
  const rows = await query<QuizQuestion>(
    `update public.quiz_questions set key = $1, title = $2, subtitle = $3, options = $4,
     sort_order = $5, is_active = $6, is_core = $7 where id = $8 returning *`,
    [...quizParams(input), id]
  );
  return rows[0] ?? null;
}

export async function deleteQuizQuestion(id: string): Promise<boolean> {
  if (!validId(id)) return false;
  const rows = await query<{ id: string }>('delete from public.quiz_questions where id = $1 returning id', [id]);
  return rows.length > 0;
}

export async function listUpdates(): Promise<SiteUpdate[]> {
  return query<SiteUpdate>('select * from public.live_updates order by published_at desc');
}

export async function createUpdate(input: UpdateInput): Promise<SiteUpdate> {
  const rows = await query<SiteUpdate>(
    `insert into public.live_updates (title, description, status, link, is_active, published_at)
     values ($1, $2, $3, $4, $5, now()) returning *`,
    [input.title, input.description, input.status, input.link, input.is_active]
  );
  return rows[0];
}

export async function updateUpdate(id: string, input: UpdateInput): Promise<SiteUpdate | null> {
  if (!validId(id)) return null;
  const rows = await query<SiteUpdate>(
    `update public.live_updates set title = $1, description = $2, status = $3, link = $4, is_active = $5
     where id = $6 returning *`,
    [input.title, input.description, input.status, input.link, input.is_active, id]
  );
  return rows[0] ?? null;
}

export async function deleteUpdate(id: string): Promise<boolean> {
  if (!validId(id)) return false;
  const rows = await query<{ id: string }>('delete from public.live_updates where id = $1 returning id', [id]);
  return rows.length > 0;
}

export async function listMessages(): Promise<ContactMessage[]> {
  return query<ContactMessage>('select * from public.contact_messages order by created_at desc limit 200');
}

export async function markMessageRead(id: string, isRead: boolean): Promise<boolean> {
  if (!validId(id)) return false;
  const rows = await query<{ id: string }>(
    'update public.contact_messages set is_read = $2 where id = $1 returning id', [id, isRead]
  );
  return rows.length > 0;
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (!validId(id)) return false;
  const rows = await query<{ id: string }>('delete from public.contact_messages where id = $1 returning id', [id]);
  return rows.length > 0;
}

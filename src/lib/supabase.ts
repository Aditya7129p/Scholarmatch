import { createClient } from '@supabase/supabase-js';
import type { QuizQuestion, Scholarship, SiteUpdate } from './types';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

/** Browser client using the publishable key. RLS limits reads to active rows. */
export const supabase = createClient(url, publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function fetchActiveScholarships(): Promise<Scholarship[]> {
  const { data, error } = await supabase
    .from('scholarships')
    .select('*')
    .eq('is_active', true)
    .order('featured', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Scholarship[];
}

export async function fetchActiveScholarshipById(id: string): Promise<Scholarship | null> {
  const { data, error } = await supabase
    .from('scholarships')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Scholarship | null) ?? null;
}

export async function fetchQuizQuestions(): Promise<QuizQuestion[]> {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as QuizQuestion[];
}

export async function fetchLiveUpdates(): Promise<SiteUpdate[]> {
  const { data, error } = await supabase
    .from('live_updates')
    .select('*')
    .eq('is_active', true)
    .order('published_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as SiteUpdate[];
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const { error } = await supabase.from('contact_messages').insert(input);
  if (error) throw new Error(error.message);
}

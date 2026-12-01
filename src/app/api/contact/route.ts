import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { contactSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body' }, { status: 400 }); }
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please check the form fields' }, { status: 400 });
  }
  try {
    const { error } = await supabase.from('contact_messages').insert(parsed.data);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not send your message' },
      { status: 500 }
    );
  }
}

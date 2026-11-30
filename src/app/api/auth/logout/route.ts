import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/env';
import { clearLocalSessionCookie } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  }
  await clearLocalSessionCookie();
  return NextResponse.json({ ok: true });
}

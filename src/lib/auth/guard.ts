import { cookies } from 'next/headers';
import { isSupabaseConfigured } from '@/lib/env';
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';
import { getProfileById } from '@/lib/db';
import type { UserProfile } from '@/types';

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const admin = createSupabaseAdminClient();
      const { data } = await admin
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!data) {
        return {
          id: user.id,
          email: user.email || '',
          fullName: (user.user_metadata?.full_name as string) || '',
          artistName: (user.user_metadata?.artist_name as string) || '',
          whatsapp: '',
          role: 'customer',
          createdAt: user.created_at,
        };
      }

      return {
        id: data.id,
        email: data.email,
        fullName: data.full_name,
        artistName: data.artist_name,
        whatsapp: data.whatsapp,
        role: data.role,
        createdAt: data.created_at,
      };
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const profile = await getProfileById(payload.userId);
  return profile;
}

export async function requireUser(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}

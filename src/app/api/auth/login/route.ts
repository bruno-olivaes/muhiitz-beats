import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured } from '@/lib/env';
import { authenticateLocalUser, getProfileById } from '@/lib/db';
import { setLocalSessionCookie } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError } from '@/lib/api-utils';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  password: z.string().min(4, 'Senha obrigatória.'),
});

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });
      if (error || !data.user) {
        return NextResponse.json({ error: 'E-mail ou senha inválidos.' }, { status: 401 });
      }
      const profile = await getProfileById(data.user.id);
      return NextResponse.json({ user: profile });
    }

    const user = await authenticateLocalUser(body.email, body.password);
    if (!user) {
      return NextResponse.json({ error: 'E-mail ou senha inválidos.' }, { status: 401 });
    }

    await setLocalSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

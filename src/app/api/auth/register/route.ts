import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isSupabaseConfigured } from '@/lib/env';
import { registerLocalUser } from '@/lib/db';
import { setLocalSessionCookie } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError } from '@/lib/api-utils';

const registerSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres.'),
  fullName: z.string().min(2, 'Informe seu nome completo.'),
  artistName: z.string().optional().default(''),
  whatsapp: z.string().optional().default(''),
});

export async function POST(req: Request) {
  try {
    const body = registerSchema.parse(await req.json());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: {
          data: {
            full_name: body.fullName,
            artist_name: body.artistName,
          },
        },
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || 'Não foi possível criar sua conta.' },
          { status: 400 }
        );
      }
      return NextResponse.json({
        user: {
          id: data.user.id,
          email: data.user.email || body.email,
          fullName: body.fullName,
          artistName: body.artistName,
          whatsapp: body.whatsapp,
          role: 'customer',
          createdAt: data.user.created_at,
        },
      });
    }

    const user = await registerLocalUser(body);
    await setLocalSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      { error: err.errors[0]?.message || 'Dados inválidos.' },
      { status: 400 }
    );
  }
  if (err instanceof Error) {
    if (err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Autenticação necessária.' }, { status: 401 });
    }
    if (err.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'Acesso restrito a administradores.' }, { status: 403 });
    }
    if (err.message === 'SLUG_EXISTS') {
      return NextResponse.json({ error: 'Já existe um item com esse slug.' }, { status: 409 });
    }
    if (err.message === 'COUPON_EXISTS') {
      return NextResponse.json({ error: 'Já existe um cupom com esse código.' }, { status: 409 });
    }
    if (err.message === 'EMAIL_EXISTS') {
      return NextResponse.json({ error: 'E-mail já cadastrado.' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
  return NextResponse.json({ error: 'Erro interno do servidor.' }, { status: 500 });
}

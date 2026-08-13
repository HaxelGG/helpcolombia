import { type NextRequest } from 'next/server';
import { getAlertas } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo = searchParams.get('tipo') || undefined;
  const activa = searchParams.get('activa');
  const alertas = await getAlertas({
    tipo,
    activa: activa !== null ? activa === 'true' : undefined,
  });
  return Response.json({ data: alertas });
}

import { type NextRequest } from 'next/server';
import { getRescatistas, createRescatista } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo = searchParams.get('tipo') || undefined;
  const estado = searchParams.get('estado') || undefined;
  const rescatistas = await getRescatistas({ tipo, estado });
  return Response.json({ data: rescatistas });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, tipo, telefono, email, disponibilidad, latitud, longitud } = body;

  if (!nombre || !tipo || !telefono) {
    return Response.json({ error: 'Faltan campos requeridos: nombre, tipo, telefono' }, { status: 400 });
  }

  const rescatista = await createRescatista({
    nombre, tipo, telefono,
    email: email || null,
    disponibilidad: disponibilidad || null,
    latitud: latitud || null,
    longitud: longitud || null,
  });

  return Response.json({ data: rescatista }, { status: 201 });
}

import { type NextRequest } from 'next/server';
import { getCentrosAcopio, createCentroAcopio } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const estado = searchParams.get('estado') || undefined;
  const centros = await getCentrosAcopio({ estado });
  return Response.json({ data: centros });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, direccion, latitud, longitud, telefono, horario, necesidades, capacidad } = body;

  if (!nombre || !direccion || latitud == null || longitud == null) {
    return Response.json({ error: 'Faltan campos requeridos: nombre, direccion, latitud, longitud' }, { status: 400 });
  }

  const centro = await createCentroAcopio({
    nombre, direccion, latitud, longitud,
    telefono: telefono || null,
    horario: horario || null,
    necesidades: necesidades ? JSON.stringify(necesidades) : null,
    capacidad: capacidad || null,
  });

  return Response.json({ data: centro }, { status: 201 });
}

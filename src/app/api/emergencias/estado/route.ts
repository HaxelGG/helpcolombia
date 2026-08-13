import { type NextRequest } from 'next/server';
import { updateEmergenciaEstado } from '@/lib/db';

export async function PATCH(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const id = searchParams.get('id');
  if (!id) {
    return Response.json({ error: 'Se requiere el ID de la emergencia' }, { status: 400 });
  }

  const body = await request.json();
  const { estado } = body;
  if (!estado) {
    return Response.json({ error: 'Se requiere el nuevo estado' }, { status: 400 });
  }

  const emergencia = await updateEmergenciaEstado(id, estado);
  if (!emergencia) {
    return Response.json({ error: 'Emergencia no encontrada' }, { status: 404 });
  }

  return Response.json({ data: emergencia });
}

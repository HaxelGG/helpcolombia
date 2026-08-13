import { type NextRequest } from 'next/server';
import { getEmergencias, createEmergencia } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const estado = searchParams.get('estado') || undefined;
  const tipo = searchParams.get('tipo') || undefined;
  const emergencias = await getEmergencias({ estado, tipo });
  return Response.json({ data: emergencias }, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tipo, descripcion, nombre_contacto, telefono_contacto, latitud, longitud, direccion, foto_url, ciudad } = body;

    if (!tipo || !descripcion || !nombre_contacto || !telefono_contacto || latitud == null || longitud == null) {
      return Response.json({ error: 'Faltan campos requeridos' }, { status: 400 });
    }

    const emergencia = await createEmergencia({ tipo, descripcion, nombre_contacto, telefono_contacto, latitud, longitud, direccion: direccion || null, foto_url: foto_url || null, ciudad: ciudad || null });

    return Response.json({ data: emergencia }, { status: 201 });
  } catch (e: unknown) {
    return Response.json({ error: e instanceof Error ? e.message : 'Error interno' }, { status: 500 });
  }
}

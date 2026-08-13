import { type NextRequest } from 'next/server';
import { getUrgencias, createUrgencia } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const estado = searchParams.get('estado') || undefined;
  const prioridad = searchParams.get('prioridad') || undefined;
  const urgencias = await getUrgencias({ estado, prioridad });
  return Response.json({ data: urgencias });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { tipo, descripcion, nombre_contacto, telefono_contacto, latitud, longitud, direccion, ciudad, prioridad } = body;

  if (!tipo || !descripcion || !nombre_contacto || !telefono_contacto) {
    return Response.json({ error: 'Faltan campos requeridos' }, { status: 400 });
  }

  const urgencia = await createUrgencia({
    tipo, descripcion, nombre_contacto, telefono_contacto,
    latitud: latitud || null,
    longitud: longitud || null,
    direccion: direccion || null,
    ciudad: ciudad || null,
    prioridad: prioridad || 'alta',
  });

  return Response.json({ data: urgencia }, { status: 201 });
}

import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function sql() {
  const cs = process.env.DATABASE_URL;
  if (!cs) throw new Error('DATABASE_URL not set');
  return neon(cs);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const ciudad = searchParams.get('ciudad') || null;
  const estado = searchParams.get('estado') || null;
  const rows = await sql()`SELECT * FROM albergues WHERE (${ciudad}::text IS NULL OR ciudad = ${ciudad}) AND (${estado}::text IS NULL OR estado = ${estado}) ORDER BY created_at DESC`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { ciudad, direccion, tipo, capacidad, contacto_nombre, contacto_telefono, servicios, estado } = body;
  if (!ciudad || !direccion || !tipo || !contacto_nombre || !contacto_telefono) {
    return Response.json({ error: 'Faltan campos requeridos: ciudad, direccion, tipo, contacto_nombre, contacto_telefono' }, { status: 400 });
  }
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO albergues (id, ciudad, direccion, tipo, capacidad, contacto_nombre, contacto_telefono, servicios, estado) VALUES (${id}, ${ciudad}, ${direccion}, ${tipo}, ${capacidad || null}, ${contacto_nombre}, ${contacto_telefono}, ${servicios || null}, ${estado || 'abierto'}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

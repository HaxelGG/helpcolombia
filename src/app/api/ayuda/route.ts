import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  const rows = await sql`SELECT * FROM solicitudes_ayuda ORDER BY created_at DESC LIMIT 100`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, telefono, ciudad, tipo, descripcion } = body;
  if (!nombre || !telefono || !tipo) return Response.json({ error: 'nombre, telefono y tipo requeridos' }, { status: 400 });
  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO solicitudes_ayuda (id, nombre, telefono, ciudad, tipo, descripcion) VALUES (${id}, ${nombre}, ${telefono}, ${ciudad || null}, ${tipo}, ${descripcion || null}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { id, estado } = await request.json();
  if (!id || !estado) return Response.json({ error: 'id y estado requeridos' }, { status: 400 });
  const sql = db();
  const rows = await sql`UPDATE solicitudes_ayuda SET estado = ${estado} WHERE id = ${id} RETURNING *`;
  return Response.json({ data: rows[0] });
}

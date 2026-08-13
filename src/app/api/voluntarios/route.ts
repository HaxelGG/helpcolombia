import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  const rows = await sql`SELECT * FROM voluntarios_registro ORDER BY created_at DESC LIMIT 100`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, telefono, ciudad, tipo } = body;
  if (!nombre || !telefono || !tipo) return Response.json({ error: 'nombre, telefono y tipo requeridos' }, { status: 400 });
  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO voluntarios_registro (id, nombre, telefono, ciudad, tipo) VALUES (${id}, ${nombre}, ${telefono}, ${ciudad || null}, ${tipo}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

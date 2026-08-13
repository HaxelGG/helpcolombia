import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS cifras_oficiales (
      id TEXT PRIMARY KEY,
      metrica TEXT NOT NULL,
      valor INTEGER NOT NULL,
      unidad TEXT,
      fuente TEXT NOT NULL,
      fecha_actualizacion TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  const rows = await sql`SELECT * FROM cifras_oficiales ORDER BY created_at DESC`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { metrica, valor, unidad, fuente, fecha_actualizacion } = body;
  if (!metrica || valor == null || !fuente) {
    return Response.json({ error: 'metrica, valor y fuente requeridos' }, { status: 400 });
  }
  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO cifras_oficiales (id, metrica, valor, unidad, fuente, fecha_actualizacion) VALUES (${id}, ${metrica}, ${valor}, ${unidad || null}, ${fuente}, ${fecha_actualizacion || null}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

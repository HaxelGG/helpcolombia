import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS zonas_sin_atender (
      id TEXT PRIMARY KEY,
      ciudad TEXT NOT NULL,
      descripcion TEXT,
      latitud DOUBLE PRECISION,
      longitud DOUBLE PRECISION,
      estado TEXT DEFAULT 'pendiente',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  const rows = await sql`SELECT * FROM zonas_sin_atender ORDER BY created_at DESC LIMIT 50`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { ciudad, descripcion, latitud, longitud } = body;
  if (!ciudad) return Response.json({ error: 'ciudad requerida' }, { status: 400 });

  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO zonas_sin_atender (id, ciudad, descripcion, latitud, longitud) VALUES (${id}, ${ciudad}, ${descripcion || null}, ${latitud || null}, ${longitud || null}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

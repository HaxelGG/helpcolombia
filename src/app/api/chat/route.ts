import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

const PALABRAS_BLOQUEADAS = ['puta', 'mierda', 'marica', 'gonorrea', 'hijueputa'];

function filtrar(mensaje: string): string {
  let m = mensaje;
  for (const p of PALABRAS_BLOQUEADAS) {
    m = m.replace(new RegExp(p, 'gi'), '*'.repeat(p.length));
  }
  return m.slice(0, 300);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const ciudad = searchParams.get('ciudad') || 'Pereira';

  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS chat_mensajes (
      id TEXT PRIMARY KEY,
      ciudad TEXT NOT NULL,
      mensaje TEXT NOT NULL,
      device_id TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  const rows = await sql`SELECT id, ciudad, mensaje, created_at FROM chat_mensajes WHERE ciudad = ${ciudad} ORDER BY created_at DESC LIMIT 100`;
  return Response.json({ data: rows.reverse() });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { ciudad, mensaje, device_id } = body;

  if (!ciudad || !mensaje || !mensaje.trim()) {
    return Response.json({ error: 'ciudad y mensaje requeridos' }, { status: 400 });
  }

  const mensajeLimpio = filtrar(mensaje.trim());
  if (mensajeLimpio.length < 2) {
    return Response.json({ error: 'Mensaje muy corto' }, { status: 400 });
  }

  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO chat_mensajes (id, ciudad, mensaje, device_id) VALUES (${id}, ${ciudad}, ${mensajeLimpio}, ${device_id || null}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';
function db() { return neon(process.env.DATABASE_URL!); }

export async function PATCH(request: NextRequest) {
  const { id, verificado_por, fuente } = await request.json();
  if (!id) return Response.json({ error: 'ID requerido' }, { status: 400 });
  const sql = db();
  const rows = await sql`UPDATE emergencies SET verificado_por = ${verificado_por || null}, fuente = ${fuente || null}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
  if (rows.length === 0) return Response.json({ error: 'No encontrado' }, { status: 404 });
  return Response.json({ data: rows[0] });
}

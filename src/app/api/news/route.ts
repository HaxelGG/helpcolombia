import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() {
  const cs = process.env.DATABASE_URL;
  if (!cs) throw new Error('DATABASE_URL not set');
  return neon(cs);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const ciudad = searchParams.get('ciudad') || null;
  const tipo = searchParams.get('tipo') || null;
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);

  try {
    const sql = db();
    const rows = await sql`SELECT * FROM noticias WHERE (${ciudad}::text IS NULL OR ciudad = ${ciudad}) AND (${tipo}::text IS NULL OR tipo = ${tipo}) ORDER BY created_at DESC LIMIT ${limit}`;
    return Response.json({ data: rows });
  } catch (e: unknown) {
    return Response.json({ data: [], error: e instanceof Error ? e.message : 'DB error' });
  }
}

import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo = searchParams.get('tipo') || null;
  const ciudad = searchParams.get('ciudad') || null;
  const estado = searchParams.get('estado') || null;
  const query = searchParams.get('q') || null;

  const sql = db();
  let rows;
  if (query) {
    rows = await sql`SELECT * FROM reunificacion WHERE nombre_persona ILIKE ${'%' + query + '%'} OR descripcion ILIKE ${'%' + query + '%'} OR nombre_reporta ILIKE ${'%' + query + '%'} ORDER BY created_at DESC LIMIT 50`;
  } else {
    rows = await sql`SELECT * FROM reunificacion WHERE (${tipo}::text IS NULL OR tipo = ${tipo}) AND (${ciudad}::text IS NULL OR ciudad = ${ciudad}) AND (${estado}::text IS NULL OR estado = ${estado}) ORDER BY created_at DESC LIMIT 50`;
  }
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { tipo, nombre_persona, nombre_reporta, telefono_reporta, ciudad, descripcion, latitud, longitud, edad, genero, caracteristicas, ultima_ubicacion } = body;

  if (!tipo || !nombre_persona) {
    return Response.json({ error: 'tipo y nombre_persona requeridos' }, { status: 400 });
  }

  const sql = db();
  const id = crypto.randomUUID();

  let matchId: string | null = null;
  if (tipo === 'estoy_bien') {
    const matches = await sql`SELECT id FROM reunificacion WHERE tipo = 'busco' AND estado = 'activo' AND nombre_persona ILIKE ${'%' + nombre_persona + '%'} LIMIT 1`;
    if (matches.length > 0) {
      matchId = matches[0].id;
      await sql`UPDATE reunificacion SET estado = 'encontrado', match_id = ${id}, updated_at = NOW() WHERE id = ${matchId}`;
    }
  } else if (tipo === 'busco') {
    const matches = await sql`SELECT id FROM reunificacion WHERE tipo = 'estoy_bien' AND estado = 'activo' AND nombre_persona ILIKE ${'%' + nombre_persona + '%'} LIMIT 1`;
    if (matches.length > 0) {
      matchId = matches[0].id;
      await sql`UPDATE reunificacion SET estado = 'encontrado', match_id = ${id}, updated_at = NOW() WHERE id = ${matchId}`;
    }
  }

  const rows = await sql`INSERT INTO reunificacion (id, tipo, nombre_persona, nombre_reporta, telefono_reporta, ciudad, descripcion, latitud, longitud, edad, genero, caracteristicas, ultima_ubicacion, match_id) VALUES (${id}, ${tipo}, ${nombre_persona}, ${nombre_reporta || null}, ${telefono_reporta || null}, ${ciudad || null}, ${descripcion || null}, ${latitud || null}, ${longitud || null}, ${edad || null}, ${genero || null}, ${caracteristicas || null}, ${ultima_ubicacion || null}, ${matchId}) RETURNING *`;
  return Response.json({ data: rows[0], match: !!matchId }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { id, estado } = await request.json();
  if (!id || !estado) return Response.json({ error: 'id y estado requeridos' }, { status: 400 });
  const sql = db();
  const rows = await sql`UPDATE reunificacion SET estado = ${estado}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
  if (rows.length === 0) return Response.json({ error: 'No encontrado' }, { status: 404 });
  return Response.json({ data: rows[0] });
}

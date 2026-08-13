import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB needed'); return neon(cs); }

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tipo = searchParams.get('tipo') || null;
  const prioridad = searchParams.get('prioridad') || null;
  const estado = searchParams.get('estado') || null;
  const ciudad = searchParams.get('ciudad') || null;

  const sql = db();
  let query = sql`SELECT * FROM survival_messages WHERE 1=1`;
  if (tipo) query = sql`${query} AND tipo = ${tipo}`;
  if (prioridad) query = sql`${query} AND prioridad = ${prioridad}`;
  if (estado) query = sql`${query} AND estado = ${estado}`;
  if (ciudad) query = sql`${query} AND ciudad = ${ciudad}`;

  const rows = await sql`
    SELECT *, 
      CASE prioridad WHEN 'critica' THEN 0 WHEN 'urgente' THEN 1 WHEN 'alta' THEN 2 WHEN 'moderado' THEN 3 ELSE 4 END as prio_sort
    FROM survival_messages 
    WHERE (${tipo}::text IS NULL OR tipo = ${tipo})
      AND (${prioridad}::text IS NULL OR prioridad = ${prioridad})
      AND (${estado}::text IS NULL OR estado = ${estado})
      AND (${ciudad}::text IS NULL OR ciudad = ${ciudad})
    ORDER BY prio_sort ASC, created_at DESC
    LIMIT 100
  `;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { client_id, tipo, prioridad, mensaje, latitud, longitud, precision_gps, location_timestamp, personas_count, heridos_count, ninos_count, adultos_mayores_count, direccion, referencia, ciudad, device_id } = body;

  if (!tipo || !prioridad) {
    return Response.json({ error: 'tipo y prioridad requeridos' }, { status: 400 });
  }

  if (latitud && (latitud < -90 || latitud > 90)) return Response.json({ error: 'Latitud inválida' }, { status: 400 });
  if (longitud && (longitud < -180 || longitud > 180)) return Response.json({ error: 'Longitud inválida' }, { status: 400 });
  if (mensaje && mensaje.length > 1000) return Response.json({ error: 'Mensaje muy largo' }, { status: 400 });

  const sql = db();

  if (client_id) {
    const existing = await sql`SELECT id FROM survival_messages WHERE client_id = ${client_id}`;
    if (existing.length > 0) {
      return Response.json({ data: existing[0].id, duplicate: true });
    }
  }

  const id = crypto.randomUUID();

  let score = 0;
  if (prioridad === 'critica') score += 50;
  if (prioridad === 'urgente') score += 30;
  if (prioridad === 'alta') score += 20;
  if (personas_count) score += Math.min(personas_count * 3, 30);
  if (heridos_count) score += heridos_count * 8;
  if (ninos_count) score += ninos_count * 6;
  if (adultos_mayores_count) score += adultos_mayores_count * 5;

  const rows = await sql`INSERT INTO survival_messages (id, client_id, device_id, tipo, prioridad, mensaje, latitud, longitud, precision_gps, location_timestamp, personas_count, heridos_count, ninos_count, adultos_mayores_count, direccion, referencia, ciudad, estado, rescue_priority_score) VALUES (${id}, ${client_id || id}, ${device_id || null}, ${tipo}, ${prioridad}, ${mensaje || null}, ${latitud || null}, ${longitud || null}, ${precision_gps || null}, ${location_timestamp || null}, ${personas_count || null}, ${heridos_count || null}, ${ninos_count || null}, ${adultos_mayores_count || null}, ${direccion || null}, ${referencia || null}, ${ciudad || null}, 'pendiente', ${score}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { id, client_id, estado, mensaje } = body;
  if ((!id && !client_id)) return Response.json({ error: 'id o client_id requerido' }, { status: 400 });

  const sql = db();
  const existing = id 
    ? await sql`SELECT id FROM survival_messages WHERE id = ${id}`
    : await sql`SELECT id FROM survival_messages WHERE client_id = ${client_id}`;
  if (existing.length === 0) return Response.json({ error: 'No encontrado' }, { status: 404 });

  const targetId = existing[0].id;
  const rows = await sql`UPDATE survival_messages SET estado = COALESCE(${estado || null}, estado), mensaje = COALESCE(${mensaje || null}, mensaje), updated_at = NOW() WHERE id = ${targetId} RETURNING *`;
  return Response.json({ data: rows[0] });
}

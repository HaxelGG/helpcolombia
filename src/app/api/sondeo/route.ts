import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { put } from '@vercel/blob';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

const RANGOS_VALOR: Record<string, number> = {
  "menos_1m": 500000,
  "1m_5m": 3000000,
  "5m_20m": 12000000,
  "20m_50m": 35000000,
  "50m_100m": 75000000,
  "mas_100m": 100000000,
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const ciudad = searchParams.get('ciudad') || null;
  const tipo_bien = searchParams.get('tipo_bien') || null;
  const agregate = searchParams.get('agregados') === 'true';

  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS sondeo_danos (
      id TEXT PRIMARY KEY,
      tipo_bien TEXT NOT NULL,
      nivel_dano TEXT NOT NULL,
      rango_valor TEXT NOT NULL,
      descripcion TEXT,
      ciudad TEXT NOT NULL,
      barrio TEXT,
      latitud DOUBLE PRECISION,
      longitud DOUBLE PRECISION,
      fotos TEXT,
      tiene_seguro INTEGER DEFAULT 0,
      tipo_documento TEXT,
      numero_documento TEXT,
      contacto_nombre TEXT,
      contacto_telefono TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  if (agregate) {
    const total = await sql`SELECT COUNT(*)::int as total, COUNT(DISTINCT ciudad)::int as ciudades FROM sondeo_danos`;
    const porCiudad = await sql`SELECT ciudad, COUNT(*)::int as reportes FROM sondeo_danos GROUP BY ciudad ORDER BY reportes DESC`;
    const porTipo = await sql`SELECT tipo_bien, COUNT(*)::int as reportes FROM sondeo_danos GROUP BY tipo_bien ORDER BY reportes DESC`;
    const porNivel = await sql`SELECT nivel_dano, COUNT(*)::int as reportes FROM sondeo_danos GROUP BY nivel_dano ORDER BY reportes DESC`;

    let valorEstimadoTotal = 0;
    const rangos = await sql`SELECT rango_valor, COUNT(*)::int as c FROM sondeo_danos GROUP BY rango_valor`;
    for (const r of rangos) {
      valorEstimadoTotal += (RANGOS_VALOR[r.rango_valor] || 0) * r.c;
    }

    return Response.json({
      data: {
        total_reportes: total[0].total,
        ciudades_afectadas: total[0].ciudades,
        valor_estimado_total: valorEstimadoTotal,
        por_ciudad: porCiudad,
        por_tipo: porTipo,
        por_nivel: porNivel,
      },
    });
  }

  const rows = await sql`SELECT * FROM sondeo_danos WHERE (${ciudad}::text IS NULL OR ciudad = ${ciudad}) AND (${tipo_bien}::text IS NULL OR tipo_bien = ${tipo_bien}) ORDER BY created_at DESC LIMIT 100`;
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const tipo_bien = formData.get('tipo_bien') as string;
  const nivel_dano = formData.get('nivel_dano') as string;
  const rango_valor = formData.get('rango_valor') as string;
  const descripcion = formData.get('descripcion') as string | null;
  const ciudad = formData.get('ciudad') as string;
  const barrio = formData.get('barrio') as string | null;
  const latitud = formData.get('latitud') ? parseFloat(formData.get('latitud') as string) : null;
  const longitud = formData.get('longitud') ? parseFloat(formData.get('longitud') as string) : null;
  const tiene_seguro = formData.get('tiene_seguro') === 'true' ? 1 : 0;
  const tipo_documento = formData.get('tipo_documento') as string | null;
  const numero_documento = formData.get('numero_documento') as string | null;
  const contacto_nombre = formData.get('contacto_nombre') as string | null;
  const contacto_telefono = formData.get('contacto_telefono') as string | null;

  if (!tipo_bien || !nivel_dano || !rango_valor || !ciudad) {
    return Response.json({ error: 'Faltan campos requeridos' }, { status: 400 });
  }

  const fotosUrls: string[] = [];
  const fotos = formData.getAll('fotos') as File[];
  for (const foto of fotos.slice(0, 3)) {
    if (foto && foto.size > 0 && process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blob = await put(`sondeo/${Date.now()}_${foto.name}`, foto, { access: 'public', addRandomSuffix: true });
        fotosUrls.push(blob.url);
      } catch {}
    }
  }

  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO sondeo_danos (id, tipo_bien, nivel_dano, rango_valor, descripcion, ciudad, barrio, latitud, longitud, fotos, tiene_seguro, tipo_documento, numero_documento, contacto_nombre, contacto_telefono) VALUES (${id}, ${tipo_bien}, ${nivel_dano}, ${rango_valor}, ${descripcion}, ${ciudad}, ${barrio}, ${latitud}, ${longitud}, ${fotosUrls.length > 0 ? JSON.stringify(fotosUrls) : null}, ${tiene_seguro}, ${tipo_documento}, ${numero_documento}, ${contacto_nombre}, ${contacto_telefono}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

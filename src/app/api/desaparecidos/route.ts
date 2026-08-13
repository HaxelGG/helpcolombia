import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { put } from '@vercel/blob';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const ciudad = searchParams.get('ciudad') || null;
  const estado = searchParams.get('estado') || null;
  const q = searchParams.get('q') || null;

  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS desaparecidos (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      edad INTEGER,
      genero TEXT,
      ciudad TEXT NOT NULL,
      descripcion TEXT,
      caracteristicas TEXT,
      ropa TEXT,
      ultima_ubicacion TEXT,
      fecha_desaparicion TEXT,
      foto_url TEXT,
      contacto_familiar TEXT,
      telefono_contacto TEXT,
      estado TEXT DEFAULT 'desaparecido',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  let rows;
  if (q) {
    rows = await sql`SELECT * FROM desaparecidos WHERE nombre ILIKE ${'%' + q + '%'} OR descripcion ILIKE ${'%' + q + '%'} ORDER BY created_at DESC LIMIT 100`;
  } else {
    rows = await sql`SELECT * FROM desaparecidos WHERE (${ciudad}::text IS NULL OR ciudad = ${ciudad}) AND (${estado}::text IS NULL OR estado = ${estado}) ORDER BY created_at DESC LIMIT 100`;
  }
  return Response.json({ data: rows });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const nombre = formData.get('nombre') as string;
  const edad = formData.get('edad') ? parseInt(formData.get('edad') as string) : null;
  const genero = formData.get('genero') as string | null;
  const ciudad = formData.get('ciudad') as string;
  const descripcion = formData.get('descripcion') as string | null;
  const caracteristicas = formData.get('caracteristicas') as string | null;
  const ropa = formData.get('ropa') as string | null;
  const ultima_ubicacion = formData.get('ultima_ubicacion') as string | null;
  const fecha_desaparicion = formData.get('fecha_desaparicion') as string | null;
  const contacto_familiar = formData.get('contacto_familiar') as string | null;
  const telefono_contacto = formData.get('telefono_contacto') as string | null;

  if (!nombre || !ciudad) {
    return Response.json({ error: 'nombre y ciudad requeridos' }, { status: 400 });
  }

  let fotoUrl: string | null = null;
  const foto = formData.get('foto') as File | null;
  if (foto && foto.size > 0 && process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`desaparecidos/${Date.now()}_${foto.name}`, foto, { access: 'public', addRandomSuffix: true });
      fotoUrl = blob.url;
    } catch {}
  }

  const sql = db();
  const id = crypto.randomUUID();
  const rows = await sql`INSERT INTO desaparecidos (id, nombre, edad, genero, ciudad, descripcion, caracteristicas, ropa, ultima_ubicacion, fecha_desaparicion, foto_url, contacto_familiar, telefono_contacto) VALUES (${id}, ${nombre}, ${edad}, ${genero}, ${ciudad}, ${descripcion}, ${caracteristicas}, ${ropa}, ${ultima_ubicacion}, ${fecha_desaparicion}, ${fotoUrl}, ${contacto_familiar}, ${telefono_contacto}) RETURNING *`;
  return Response.json({ data: rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { id, estado } = await request.json();
  if (!id || !estado) return Response.json({ error: 'id y estado requeridos' }, { status: 400 });
  const sql = db();
  const rows = await sql`UPDATE desaparecidos SET estado = ${estado} WHERE id = ${id} RETURNING *`;
  if (rows.length === 0) return Response.json({ error: 'No encontrado' }, { status: 404 });
  return Response.json({ data: rows[0] });
}

import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tabla = searchParams.get('tabla') || 'emergencias';
  const sql = db();

  const tablasPermitidas: Record<string, string> = {
    emergencias: 'emergencies',
    urgencias: 'urgent_needs',
    desaparecidos: 'desaparecidos',
    sondeo: 'sondeo_danos',
    centros: 'centros_acopio',
    rescatistas: 'rescuers',
    albergues: 'albergues',
    voluntarios: 'voluntarios_registro',
    ayudas: 'solicitudes_ayuda',
    chat: 'chat_mensajes',
  };

  const tablaReal = tablasPermitidas[tabla];
  if (!tablaReal) return Response.json({ error: 'Tabla no válida' }, { status: 400 });

  const rows = await sql`SELECT * FROM ${sql.unsafe(tablaReal)} ORDER BY created_at DESC LIMIT 500`;

  if (rows.length === 0) return new Response("Sin datos", { headers: { "Content-Type": "text/plain" } });

  const columns = Object.keys(rows[0]);
  const header = columns.join(",");
  const csv = rows.map((r: any) => columns.map((c) => {
    const v = r[c];
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  }).join(",")).join("\n");

  return new Response(header + "\n" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${tabla}_colombia_responde.csv"`,
    },
  });
}

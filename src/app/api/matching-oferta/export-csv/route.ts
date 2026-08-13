import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  const rows = await sql`SELECT id, tipo, descripcion, ciudad, prioridad, estado, created_at FROM urgent_needs ORDER BY created_at DESC`;

  const header = "id,tipo,descripcion,ciudad,prioridad,estado,fecha\n";
  const csv = rows.map((r: any) =>
    [r.id, r.tipo, `"${(r.descripcion || '').replace(/"/g, '""')}"`, r.ciudad, r.prioridad, r.estado, r.created_at].join(",")
  ).join("\n");

  return new Response(header + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="urgencias_colombia_responde.csv"',
    },
  });
}

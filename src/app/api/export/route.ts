import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB needed'); return neon(cs); }

export async function GET() {
  const sql = db();
  const [emergencias, , , , urgencias, alertas, stats] = await Promise.all([
    sql`SELECT * FROM emergencies ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM rescuers ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM centros_acopio ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM albergues ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM urgent_needs ORDER BY created_at DESC LIMIT 50`,
    sql`SELECT * FROM alertas WHERE activa = 1 ORDER BY created_at DESC`,
    (async () => {
      const s = db();
      return {
        total_emergencias: (await s`SELECT COUNT(*)::int as c FROM emergencies`)[0].c,
        total_rescatistas: (await s`SELECT COUNT(*)::int as c FROM rescuers`)[0].c,
        total_centros: (await s`SELECT COUNT(*)::int as c FROM centros_acopio`)[0].c,
        emergencias_pendientes: (await s`SELECT COUNT(*)::int as c FROM emergencies WHERE estado='pendiente'`)[0].c,
      };
    })(),
  ]);

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Reporte Colombia Responde</title>
<style>body{font-family:system-ui,sans-serif;margin:20px 30px;color:#1a1a1a}h1{color:#CE1126;border-bottom:3px solid #003893;padding-bottom:5px}h2{color:#003893;margin-top:25px}table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#003893;color:white}.badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:bold}.critica{background:#fee2e2;color:#991b1b}.alta{background:#ffedd5;color:#9a3412}.stats{display:flex;gap:20px;flex-wrap:wrap}.stat{background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:15px 25px;text-align:center}.stat .num{font-size:32px;font-weight:bold;color:#003893}.stat .label{font-size:12px;color:#64748b}@media print{body{margin:0;padding:15px}}</style></head><body>
<h1>🇨🇴 Colombia Responde - Reporte de Situación</h1>
<p>Generado: ${new Date().toLocaleString('es-CO')} | Fuente: helpcolombia.site</p>
<div class="stats">
  <div class="stat"><div class="num">${stats.total_emergencias}</div><div class="label">Emergencias Totales</div></div>
  <div class="stat"><div class="num">${stats.emergencias_pendientes}</div><div class="label">Pendientes</div></div>
  <div class="stat"><div class="num">${stats.total_rescatistas}</div><div class="label">Rescatistas</div></div>
  <div class="stat"><div class="num">${stats.total_centros}</div><div class="label">Centros Acopio</div></div>
</div>
<h2>Emergencias Recientes (${(emergencias as any[]).length})</h2>
<table><tr><th>Ciudad</th><th>Tipo</th><th>Descripción</th><th>Estado</th></tr>
${(emergencias as any[]).map((e: any) => `<tr><td>${e.direccion?.split(',').pop()?.trim() || 'N/A'}</td><td>${e.tipo}</td><td>${(e.descripcion || '').slice(0,80)}</td><td>${e.estado}</td></tr>`).join('')}
</table>
<h2>Urgencias (${(urgencias as any[]).length})</h2>
<table><tr><th>Ciudad</th><th>Tipo</th><th>Prioridad</th><th>Descripción</th></tr>
${(urgencias as any[]).map((u: any) => `<tr><td>${u.ciudad || 'N/A'}</td><td>${u.tipo}</td><td><span class="badge ${u.prioridad}">${u.prioridad}</span></td><td>${(u.descripcion || '').slice(0,80)}</td></tr>`).join('')}
</table>
<h2>Alertas Activas (${(alertas as any[]).length})</h2>
<table><tr><th>Nivel</th><th>Título</th><th>Fuente</th></tr>
${(alertas as any[]).map((a: any) => `<tr><td><span class="badge ${a.nivel === 'roja' ? 'critica' : 'alta'}">${a.nivel}</span></td><td>${a.titulo}</td><td>${a.fuente || 'N/A'}</td></tr>`).join('')}
</table>
<p style="margin-top:30px;color:#94a3b8;font-size:10px">Reporte generado por Colombia Responde - helpcolombia.site</p>
</body></html>`;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

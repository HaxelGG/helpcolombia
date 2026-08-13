import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();

  // Oferta: centros de acopio con necesidades (lo que reciben)
  const centros = await sql`SELECT id, nombre, direccion, necesidades FROM centros_acopio WHERE estado = 'activo'`;

  // Demanda: urgencias activas (lo que necesitan)
  const urgencias = await sql`SELECT id, tipo, descripcion, ciudad, prioridad FROM urgent_needs WHERE estado = 'pendiente'`;

  // Mapa de tipos de urgencia a necesidades de centros
  const tipoNecesidad: Record<string, string> = {
    sin_alimentos: 'alimentos',
    sin_agua: 'agua',
    persona_atrapada: 'rescate',
    herido_grave: 'medico',
    sin_refugio: 'refugio',
    desaparecido: 'busqueda',
    necesita_medicamentos: 'medicinas',
  };

  const matches: any[] = [];

  for (const u of urgencias) {
    const necesidad = tipoNecesidad[u.tipo] || 'otro';
    // Match by need keyword in necesidades field (ciudad is embedded in direccion text)
    const centrosCercanos = centros.filter((c: any) => {
      const necesidadText = (c.necesidades || '').toLowerCase();
      const direccionText = (c.direccion || '').toLowerCase();
      const ciudadText = (u.ciudad || '').toLowerCase();
      return necesidadText.includes(necesidad) || direccionText.includes(ciudadText);
    }).slice(0, 3);

    if (centrosCercanos.length > 0) {
      matches.push({
        urgencia: u,
        necesidad,
        centros_sugeridos: centrosCercanos.map((c: any) => ({ id: c.id, nombre: c.nombre, direccion: c.direccion })),
      });
    }
  }

  return Response.json({
    data: {
      total_urgencias: urgencias.length,
      total_centros: centros.length,
      matches: matches.slice(0, 20),
    },
  });
}

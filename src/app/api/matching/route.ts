import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = parseFloat(searchParams.get('lat') || '0');
  const lng = parseFloat(searchParams.get('lng') || '0');

  if (!lat || !lng) {
    return Response.json({ error: 'lat y lng requeridos' }, { status: 400 });
  }

  function distKm(lat2: number, lng2: number) {
    const R = 6371;
    const dLat = (lat2 - lat) * Math.PI / 180;
    const dLng = (lng2 - lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2) * Math.sin(dLng/2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 10) / 10;
  }

  function sortByDist(items: any[]) {
    return items
      .map((i: any) => ({ ...i, distancia_km: (i.latitud != null && i.longitud != null) ? distKm(i.latitud, i.longitud) : null }))
      .sort((a: any, b: any) => (a.distancia_km ?? 9999) - (b.distancia_km ?? 9999));
  }

  const results: any = { emergencias_cercanas: [], rescatistas_cercanos: [], centros_cercanos: [], albergues_cercanos: [] };

  try {
    const sql = db();
    const emergencias = await sql`SELECT id, tipo, descripcion, latitud, longitud, direccion, estado, created_at FROM emergencies WHERE latitud IS NOT NULL AND longitud IS NOT NULL ORDER BY created_at DESC LIMIT 10`;
    results.emergencias_cercanas = sortByDist(emergencias);
  } catch {}
  
  try {
    const sql = db();
    const rescatistas = await sql`SELECT id, nombre, tipo, telefono, latitud, longitud FROM rescuers WHERE latitud IS NOT NULL AND longitud IS NOT NULL ORDER BY created_at DESC LIMIT 10`;
    results.rescatistas_cercanos = sortByDist(rescatistas);
  } catch {}

  try {
    const sql = db();
    const centros = await sql`SELECT id, nombre, direccion, latitud, longitud FROM centros_acopio ORDER BY created_at DESC LIMIT 10`;
    results.centros_cercanos = sortByDist(centros);
  } catch {}

  try {
    const sql = db();
    const albergues = await sql`SELECT id, ciudad, direccion, tipo FROM albergues ORDER BY created_at DESC LIMIT 10`;
    results.albergues_cercanos = albergues;
  } catch {}

  return Response.json(results);
}

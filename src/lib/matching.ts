export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function matchEmergenciesToRescuers(emergencias: any[], rescatistas: any[]): any[] {
  return emergencias.map(e => {
    if (!e.latitud || !e.longitud) return { ...e, rescatistas_cercanos: [] };
    const nearby = rescatistas
      .filter(r => r.latitud && r.longitud)
      .map(r => ({ ...r, distancia_km: Math.round(haversine(e.latitud, e.longitud, r.latitud, r.longitud) * 10) / 10 }))
      .sort((a, b) => a.distancia_km - b.distancia_km)
      .slice(0, 5);
    return { ...e, rescatistas_cercanos: nearby };
  });
}

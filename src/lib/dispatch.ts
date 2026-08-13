export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export function findNearestRescuers(
  lat: number, lng: number,
  rescatistas: { nombre: string; tipo: string; telefono: string; latitud?: number; longitud?: number }[],
  limit = 3
) {
  return rescatistas
    .filter((r) => r.latitud && r.longitud)
    .map((r) => ({
      ...r,
      distancia_km: Math.round(haversine(lat, lng, r.latitud!, r.longitud!) * 10) / 10,
    }))
    .sort((a, b) => a.distancia_km - b.distancia_km)
    .slice(0, limit);
}

export function generateDispatchMessage(emergencia: {
  tipo: string; descripcion: string; direccion?: string; latitud?: number; longitud?: number;
}, rescuerName: string) {
  const tipoLabel: Record<string, string> = {
    persona_atrapada: "PERSONA ATRAPADA", herido: "HERIDO", desaparecido: "DESAPARECIDO",
    derrumbe: "DERRUMBE", incendio: "INCENDIO", otro: "EMERGENCIA",
  };
  const tipo = tipoLabel[emergencia.tipo] || emergencia.tipo.toUpperCase();
  let msg = `🚨 *DESPACHO DE EMERGENCIA* 🚨%0A%0A`;
  msg += `👤 *Asignado a:* ${rescuerName}%0A%0A`;
  msg += `📢 *Tipo:* ${tipo}%0A`;
  msg += `📝 *Situación:* ${emergencia.descripcion}%0A`;
  if (emergencia.direccion) msg += `📍 *Dirección:* ${emergencia.direccion}%0A`;
  if (emergencia.latitud && emergencia.longitud) {
    msg += `🗺️ *Ver en mapa:* https://maps.google.com/?q=${emergencia.latitud},${emergencia.longitud}%0A`;
  }
  msg += `%0A⚠️ *Prioridad:* ALTA%0A`;
  msg += `📞 *Coordinar por este chat*%0A`;
  msg += `%0A_Despachado desde Colombia Responde - helpcolombia.site_`;
  return msg;
}

export function dispatchToRescuer(
  emergencia: {
    id: string; tipo: string; descripcion: string; direccion?: string; latitud?: number; longitud?: number;
  },
  rescuer: { nombre: string; telefono: string; tipo: string; distancia_km?: number }
) {
  const msg = generateDispatchMessage(emergencia, rescuer.nombre);

  // Remove non-numeric characters for WhatsApp
  const phone = rescuer.telefono.replace(/\D/g, "");
  const fullPhone = phone.startsWith("57") ? phone : `57${phone}`;

  // Open WhatsApp
  window.open(`https://wa.me/${fullPhone}?text=${msg}`, "_blank");

  // Mark emergency as in_progress
  fetch("/api/emergencias/estado", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: emergencia.id,
      estado: "en_proceso",
    }),
  }).catch(() => {});

  return { phone: fullPhone, message: msg };
}

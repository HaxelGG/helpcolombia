import { neon } from '@neondatabase/serverless';
import type { Emergencia, Rescatista, CentroAcopio, Subsidio, Urgencia, Alerta, CiudadEmergencia } from '@/types';

function sql() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(connectionString);
}

// ===================== EMERGENCIAS =====================

export async function getEmergencias(filters?: { estado?: string; tipo?: string }): Promise<Emergencia[]> {
  const estado = filters?.estado || null;
  const tipo = filters?.tipo || null;
  const rows = await sql()`SELECT * FROM emergencies WHERE (${estado}::text IS NULL OR estado = ${estado}) AND (${tipo}::text IS NULL OR tipo = ${tipo}) ORDER BY created_at DESC`;
  return rows as Emergencia[];
}

export async function getEmergenciaById(id: string): Promise<Emergencia | undefined> {
  const rows = await sql()`SELECT * FROM emergencies WHERE id = ${id}`;
  return rows[0] as Emergencia | undefined;
}

export async function createEmergencia(data: Omit<Emergencia, 'id' | 'created_at' | 'updated_at' | 'estado'> & { estado?: string }): Promise<Emergencia> {
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO emergencies (id, tipo, descripcion, nombre_contacto, telefono_contacto, latitud, longitud, direccion, estado, foto_url, ciudad) VALUES (${id}, ${data.tipo}, ${data.descripcion}, ${data.nombre_contacto}, ${data.telefono_contacto}, ${data.latitud}, ${data.longitud}, ${data.direccion}, ${data.estado || 'pendiente'}, ${data.foto_url || null}, ${(data as any).ciudad || null}) RETURNING *`;
  return rows[0] as Emergencia;
}

export async function updateEmergenciaEstado(id: string, estado: string): Promise<Emergencia | undefined> {
  const rows = await sql()`UPDATE emergencies SET estado = ${estado}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
  return rows[0] as Emergencia | undefined;
}

// ===================== RESCATISTAS =====================

export async function getRescatistas(filters?: { tipo?: string; estado?: string }): Promise<Rescatista[]> {
  const tipo = filters?.tipo || null;
  const fiEstado = filters?.estado || null;
  const rows = await sql()`SELECT * FROM rescuers WHERE (${tipo}::text IS NULL OR tipo = ${tipo}) AND (${fiEstado}::text IS NULL OR estado = ${fiEstado}) ORDER BY created_at DESC`;
  return rows as Rescatista[];
}

export async function createRescatista(data: Omit<Rescatista, 'id' | 'created_at' | 'estado'> & { estado?: string }): Promise<Rescatista> {
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO rescuers (id, nombre, tipo, telefono, email, disponibilidad, latitud, longitud, estado) VALUES (${id}, ${data.nombre}, ${data.tipo}, ${data.telefono}, ${data.email}, ${data.disponibilidad}, ${data.latitud}, ${data.longitud}, ${data.estado || 'activo'}) RETURNING *`;
  return rows[0] as Rescatista;
}

// ===================== CENTROS DE ACOPIO =====================

export async function getCentrosAcopio(filters?: { estado?: string }): Promise<CentroAcopio[]> {
  const fiEstado = filters?.estado || null;
  const rows = await sql()`SELECT * FROM centros_acopio WHERE (${fiEstado}::text IS NULL OR estado = ${fiEstado}) ORDER BY created_at DESC`;
  return rows as CentroAcopio[];
}

export async function getCentroAcopioById(id: string): Promise<CentroAcopio | undefined> {
  const rows = await sql()`SELECT * FROM centros_acopio WHERE id = ${id}`;
  return rows[0] as CentroAcopio | undefined;
}

export async function createCentroAcopio(data: Omit<CentroAcopio, 'id' | 'created_at' | 'estado'> & { estado?: string }): Promise<CentroAcopio> {
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO centros_acopio (id, nombre, direccion, latitud, longitud, telefono, horario, necesidades, capacidad, estado) VALUES (${id}, ${data.nombre}, ${data.direccion}, ${data.latitud}, ${data.longitud}, ${data.telefono}, ${data.horario}, ${data.necesidades}, ${data.capacidad}, ${data.estado || 'activo'}) RETURNING *`;
  return rows[0] as CentroAcopio;
}

// ===================== SUBSIDIOS =====================

export async function getSubsidios(filters?: { estado?: string; departamento?: string; municipio?: string }): Promise<Subsidio[]> {
  const estado = filters?.estado || null;
  const departamento = filters?.departamento || null;
  const municipio = filters?.municipio || null;
  const rows = await sql()`SELECT * FROM subsidies WHERE (${estado}::text IS NULL OR estado = ${estado}) AND (${departamento}::text IS NULL OR departamento = ${departamento}) AND (${municipio}::text IS NULL OR municipio = ${municipio}) ORDER BY created_at DESC`;
  return rows as Subsidio[];
}

export async function getSubsidioById(id: string): Promise<Subsidio | undefined> {
  const rows = await sql()`SELECT * FROM subsidies WHERE id = ${id}`;
  return rows[0] as Subsidio | undefined;
}

export async function createSubsidio(data: Omit<Subsidio, 'id' | 'created_at' | 'updated_at' | 'estado' | 'notas_internas'> & { estado?: string; notas_internas?: string }): Promise<Subsidio> {
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO subsidies (id, nombre_solicitante, tipo_documento, numero_documento, telefono, email, direccion_vivienda, latitud_vivienda, longitud_vivienda, municipio, departamento, tipo_vivienda, estado_vivienda, num_habitantes, num_familiares_fallecidos, detalle_fallecidos, ingresos_mensuales, es_cabeza_familia, tiene_discapacidad, fotos, documentos, estado, notas_internas) VALUES (${id}, ${data.nombre_solicitante}, ${data.tipo_documento}, ${data.numero_documento}, ${data.telefono}, ${data.email}, ${data.direccion_vivienda}, ${data.latitud_vivienda}, ${data.longitud_vivienda}, ${data.municipio}, ${data.departamento}, ${data.tipo_vivienda}, ${data.estado_vivienda}, ${data.num_habitantes}, ${data.num_familiares_fallecidos}, ${data.detalle_fallecidos}, ${data.ingresos_mensuales}, ${data.es_cabeza_familia}, ${data.tiene_discapacidad}, ${data.fotos}, ${data.documentos}, ${data.estado || 'pendiente'}, ${data.notas_internas || null}) RETURNING *`;
  return rows[0] as Subsidio;
}

export async function updateSubsidioEstado(id: string, estado: string, notas?: string): Promise<Subsidio | undefined> {
  const rows = notas
    ? await sql()`UPDATE subsidies SET estado = ${estado}, notas_internas = ${notas}, updated_at = NOW() WHERE id = ${id} RETURNING *`
    : await sql()`UPDATE subsidies SET estado = ${estado}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
  return rows[0] as Subsidio | undefined;
}

// ===================== ESTADISTICAS =====================

export async function getDashboardStats() {
  const s = sql();
  const [
    totalEmergencias,
    emergenciasPendientes,
    emergenciasAtendidas,
    totalRescatistas,
    totalCentros,
    totalAlbergues,
    alberguesAbiertos,
    alberguesLlenos,
  ] = await Promise.all([
    (await s`SELECT COUNT(*)::int as count FROM emergencies`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM emergencies WHERE estado = 'pendiente'`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM emergencies WHERE estado = 'atendida' OR estado = 'cerrada'`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM rescuers`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM centros_acopio`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM albergues`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM albergues WHERE estado = 'abierto'`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM albergues WHERE estado = 'lleno'`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM urgent_needs`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM urgent_needs WHERE estado = 'pendiente'`)[0].count,
    (await s`SELECT COUNT(*)::int as count FROM alertas WHERE activa = 1`)[0].count,
  ]);

  return {
    total_emergencias: Number(totalEmergencias),
    emergencias_pendientes: Number(emergenciasPendientes),
    emergencias_atendidas: Number(emergenciasAtendidas),
    total_rescatistas: Number(totalRescatistas),
    total_centros: Number(totalCentros),
    total_albergues: Number(totalAlbergues),
    albergues_abiertos: Number(alberguesAbiertos),
    albergues_llenos: Number(alberguesLlenos),
    total_urgencias: Number((await s`SELECT COUNT(*)::int as count FROM urgent_needs`)[0].count),
    urgencias_pendientes: Number((await s`SELECT COUNT(*)::int as count FROM urgent_needs WHERE estado = 'pendiente'`)[0].count),
    alertas_activas: Number((await s`SELECT COUNT(*)::int as count FROM alertas WHERE activa = 1`)[0].count),
  };
}

// ===================== URGENCIAS =====================

export async function getUrgencias(filters?: { estado?: string; prioridad?: string }): Promise<Urgencia[]> {
  const estado = filters?.estado || null;
  const prioridad = filters?.prioridad || null;
  const rows = await sql()`SELECT * FROM urgent_needs WHERE (${estado}::text IS NULL OR estado = ${estado}) AND (${prioridad}::text IS NULL OR prioridad = ${prioridad}) ORDER BY created_at DESC`;
  return rows as Urgencia[];
}

export async function createUrgencia(data: Omit<Urgencia, 'id' | 'created_at' | 'updated_at' | 'estado'> & { estado?: string }): Promise<Urgencia> {
  const id = crypto.randomUUID();
  const rows = await sql()`INSERT INTO urgent_needs (id, tipo, descripcion, nombre_contacto, telefono_contacto, latitud, longitud, direccion, ciudad, estado, prioridad) VALUES (${id}, ${data.tipo}, ${data.descripcion}, ${data.nombre_contacto}, ${data.telefono_contacto}, ${data.latitud}, ${data.longitud}, ${data.direccion}, ${data.ciudad}, ${data.estado || 'pendiente'}, ${data.prioridad || 'alta'}) RETURNING *`;
  return rows[0] as Urgencia;
}

export async function updateUrgenciaEstado(id: string, estado: string): Promise<Urgencia | undefined> {
  const rows = await sql()`UPDATE urgent_needs SET estado = ${estado}, updated_at = NOW() WHERE id = ${id} RETURNING *`;
  return rows[0] as Urgencia | undefined;
}

// ===================== ALERTAS =====================

export async function getAlertas(filters?: { tipo?: string; activa?: boolean }): Promise<Alerta[]> {
  const tipo = filters?.tipo || null;
  const rows = filters?.activa !== undefined
    ? await sql()`SELECT * FROM alertas WHERE (${tipo}::text IS NULL OR tipo = ${tipo}) AND activa = ${filters.activa ? 1 : 0} ORDER BY created_at DESC`
    : await sql()`SELECT * FROM alertas WHERE (${tipo}::text IS NULL OR tipo = ${tipo}) ORDER BY created_at DESC`;
  return rows as Alerta[];
}

// ===================== CIUDADES EMERGENCIA =====================

export async function getCiudadesEmergencia(filters?: { departamento?: string }): Promise<CiudadEmergencia[]> {
  const departamento = filters?.departamento || null;
  const rows = await sql()`SELECT * FROM ciudades_emergencia WHERE (${departamento}::text IS NULL OR departamento = ${departamento}) ORDER BY ciudad ASC`;
  return rows as CiudadEmergencia[];
}

export async function getAlberguesCount() {
  const rows = await sql()`SELECT COUNT(*)::int as count FROM albergues`;
  return Number(rows[0].count);
}

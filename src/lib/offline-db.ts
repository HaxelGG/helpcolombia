import Dexie, { type Table } from "dexie";
import type { Emergencia, Rescatista, CentroAcopio, Subsidio, Urgencia, Alerta, CiudadEmergencia } from "@/types";

class OfflineDB extends Dexie {
  emergencias!: Table<Emergencia, string>;
  rescatistas!: Table<Rescatista, string>;
  centros_acopio!: Table<CentroAcopio, string>;
  subsidios!: Table<Subsidio, string>;
  urgencias!: Table<Urgencia, string>;
  alertas!: Table<Alerta, string>;
  ciudades!: Table<CiudadEmergencia, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  albergues!: Table<any, string>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  reunificacion!: Table<any, string>;
  stats!: Table<{ key: string; value: unknown; updated: number }, string>;
  pendingMutations!: Table<{ id: string; endpoint: string; method: string; body: unknown; created: number }, string>;

  constructor() {
    super("ColombiaRespondeOffline");
    this.version(3).stores({
      emergencias: "id, estado, tipo, created_at",
      rescatistas: "id, tipo, estado",
      centros_acopio: "id, estado",
      subsidios: "id, estado, departamento, municipio",
      urgencias: "id, estado, prioridad",
      alertas: "id, tipo, nivel, activa",
      ciudades: "id, departamento, ciudad",
      albergues: "id, ciudad, estado",
      reunificacion: "id, tipo, estado, nombre_persona",
      stats: "key",
      pendingMutations: "id, endpoint, created",
    });
  }
}

export const offlineDB = new OfflineDB();

export async function cacheApiData(endpoint: string, data: unknown[]) {
  const table = getTableForEndpoint(endpoint);
  if (!table || data.length === 0) return;
  try {
    await table.clear();
    await table.bulkPut(data as never[]);
    await offlineDB.stats.put({ key: endpoint, value: Date.now(), updated: Date.now() });
  } catch {}
}

export async function getOfflineData<T>(endpoint: string): Promise<T[]> {
  const table = getTableForEndpoint(endpoint);
  if (!table) return [];
  try {
    return (await table.toArray()) as unknown as T[];
  } catch {
    return [];
  }
}

export async function queueMutation(endpoint: string, method: string, body: unknown) {
  const id = crypto.randomUUID();
  await offlineDB.pendingMutations.put({ id, endpoint, method, body, created: Date.now() });
  return id;
}

export async function syncPendingMutations() {
  const pending = await offlineDB.pendingMutations.toArray();
  for (const mut of pending) {
    try {
      const res = await fetch(mut.endpoint, {
        method: mut.method,
        headers: mut.method !== "GET" ? { "Content-Type": "application/json" } : undefined,
        body: mut.method !== "GET" ? JSON.stringify(mut.body) : undefined,
      });
      if (res.ok) {
        await offlineDB.pendingMutations.delete(mut.id);
      }
    } catch {
      // Will retry next time
    }
  }
}

function getTableForEndpoint(endpoint: string): Table | null {
  if (endpoint.includes("emergencias")) return offlineDB.emergencias;
  if (endpoint.includes("rescatistas")) return offlineDB.rescatistas;
  if (endpoint.includes("centros-acopio")) return offlineDB.centros_acopio;
  if (endpoint.includes("subsidios")) return offlineDB.subsidios;
  if (endpoint.includes("albergues")) return offlineDB.albergues;
  if (endpoint.includes("reunificacion")) return offlineDB.reunificacion;
  if (endpoint.includes("urgencias")) return offlineDB.urgencias;
  if (endpoint.includes("alertas")) return offlineDB.alertas;
  if (endpoint.includes("ciudades-emergencia")) return offlineDB.ciudades;
  return null;
}

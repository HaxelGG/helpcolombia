"use client";

import { useState, useEffect, useCallback } from "react";
import { cacheApiData, getOfflineData, syncPendingMutations, queueMutation } from "@/lib/offline-db";
import { EMERGENCY_DATA } from "@/data/emergency-data";

let embeddedSeeded = false;

export function useOnlineStatus() {
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  useEffect(() => {
    const go = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", go);
    window.addEventListener("offline", off);
    if (online) syncPendingMutations();
    return () => { window.removeEventListener("online", go); window.removeEventListener("offline", off); };
  }, [online]);
  return online;
}

function getEmbeddedData<T>(endpoint: string): T[] {
  const base = endpoint.split("?")[0];
  const data: Record<string, unknown[]> = {
    "/api/emergencias": EMERGENCY_DATA.emergencias,
    "/api/rescatistas": EMERGENCY_DATA.rescatistas,
    "/api/centros-acopio": EMERGENCY_DATA.centros_acopio,
    "/api/urgencias": EMERGENCY_DATA.urgencias,
    "/api/alertas": EMERGENCY_DATA.alertas,
    "/api/ciudades-emergencia": EMERGENCY_DATA.ciudades_emergencia,
  };
  return (data[base] || []) as T[];
}

async function seedEmbeddedData() {
  if (embeddedSeeded) return;
  embeddedSeeded = true;
  try {
    const endpoints: [string, unknown[]][] = [
      ["/api/emergencias", EMERGENCY_DATA.emergencias],
      ["/api/rescatistas", EMERGENCY_DATA.rescatistas],
      ["/api/centros-acopio", EMERGENCY_DATA.centros_acopio],
      ["/api/urgencias", EMERGENCY_DATA.urgencias],
      ["/api/alertas", EMERGENCY_DATA.alertas],
      ["/api/ciudades-emergencia", EMERGENCY_DATA.ciudades_emergencia],
    ];
    for (const [endpoint, data] of endpoints) {
      const existing = await getOfflineData(endpoint);
      if (existing.length === 0) {
        await cacheApiData(endpoint, data);
      }
    }
  } catch {}
}

export function useOfflineData<T>(endpoint: string) {
  const [data, setData] = useState<T[]>(getEmbeddedData<T>(endpoint));
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(true);

  useEffect(() => {
    let cancelled = false;
    seedEmbeddedData();

    async function load() {
      try {
        const offline = await getOfflineData<T>(endpoint);
        if (offline.length > 0 && !cancelled) {
          setData(offline);
          setFromCache(true);
        }
      } catch {}

      if (navigator.onLine) {
        try {
          const res = await fetch(endpoint);
          if (!res.ok) throw new Error("API error");
          const json = await res.json();
          const apiData = (json.data || []) as T[];
          if (apiData.length > 0 && !cancelled) {
            setData(apiData);
            setFromCache(false);
            cacheApiData(endpoint, apiData).catch(() => {});
          }
        } catch {
          // Keep whatever data we have (embedded or offline)
        }
      }

      if (!cancelled) setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, [endpoint]);

  const mutate = useCallback(async (method: string, body?: unknown) => {
    if (!navigator.onLine) {
      await queueMutation(endpoint, method, body);
      return { ok: false, offline: true };
    }
    try {
      const res = await fetch(endpoint, {
        method,
        headers: method !== "GET" ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok) {
        const json = await res.json();
        const current = await getOfflineData<T>(endpoint);
        setData(json.data || current);
        return json;
      }
    } catch {}
    return { ok: false };
  }, [endpoint]);

  return { data, loading, fromCache, mutate };
}

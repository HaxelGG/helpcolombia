"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Emergencia, Rescatista, CentroAcopio } from "@/types";
import { useOnlineStatus } from "@/hooks/useOfflineData";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type L = any;

declare global {
  interface Window {
    L: L;
  }
}

interface MarkerCard {
  tipo: "emergencia" | "rescatista" | "centro";
  titulo: string;
  subtitulo: string;
  latitud: number;
  longitud: number;
}

export default function MapaCrisis() {
  const online = useOnlineStatus();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L>(null);
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [markers, setMarkers] = useState<MarkerCard[]>([]);
  const [precaching, setPrecaching] = useState(false);
  const [viewMode, setViewMode] = useState<"marcadores" | "calor">("marcadores");
  const markersLayerRef = useRef<L | null>(null);
  const heatLayerRef = useRef<L | null>(null);

  function precacheTiles(map: any) {
    const cities = [
      { name: "Pereira", lat: 4.8087, lng: -75.6906, zoom: 14 },
      { name: "Cali", lat: 3.4516, lng: -76.5319, zoom: 14 },
      { name: "Quibdó", lat: 5.6947, lng: -76.6547, zoom: 14 },
      { name: "San José del Palmar", lat: 4.8953, lng: -76.2453, zoom: 14 },
      { name: "Manizales", lat: 5.0667, lng: -75.5167, zoom: 14 },
    ];

    if (!navigator.onLine) return;

    setPrecaching(true);

    for (const city of cities) {
      const n = Math.pow(2, city.zoom);
      const xtile = Math.floor((city.lng + 180) / 360 * n);
      const ytile = Math.floor((1 - Math.log(Math.tan(city.lat * Math.PI / 180) + 1 / Math.cos(city.lat * Math.PI / 180)) / Math.PI) / 2 * n);

      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const url = `https://tile.openstreetmap.org/${city.zoom}/${xtile + dx}/${ytile + dy}.png`;
          fetch(url, { cache: "force-cache" }).catch(() => {});
        }
      }
    }

    setTimeout(() => setPrecaching(false), 2000);
  }

  useEffect(() => {
    if (!online) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => setLoaded(true);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, [online]);

  useEffect(() => {
    if (!loaded || !mapRef.current || mapInstanceRef.current) return;

    const L = window.L;
    const map = L.map(mapRef.current).setView([4.5709, -74.2973], 6);
    mapInstanceRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }    ).addTo(map);

    precacheTiles(map);

    const markersLayer = L.layerGroup().addTo(map);
    const heatLayer = L.layerGroup();
    markersLayerRef.current = markersLayer;
    heatLayerRef.current = heatLayer;

    const emergenciaIcon = L.divIcon({
      html: '<div style="background:#ef4444;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">!</div>',
      className: "",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const rescatistaIcon = L.divIcon({
      html: '<div style="background:#22c55e;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">+</div>',
      className: "",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const centroIcon = L.divIcon({
      html: '<div style="background:#3b82f6;color:white;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)">📦</div>',
      className: "",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    fetch("/api/emergencias")
      .then((r) => r.json())
      .then((json) => {
        const emergencias = json.data as Emergencia[];
        emergencias.forEach((e) => {
          L.marker([e.latitud, e.longitud], { icon: emergenciaIcon })
            .bindPopup(
              `<b>${e.tipo}</b><br>${e.descripcion}<br>Estado: ${e.estado}`
            )
            .addTo(markersLayer);
        });

        const grupos = new Map<string, { lat: number; lng: number; count: number }>();
        emergencias.forEach((e) => {
          const key = `${e.latitud.toFixed(2)},${e.longitud.toFixed(2)}`;
          const g = grupos.get(key);
          if (g) g.count += 1;
          else grupos.set(key, { lat: e.latitud, lng: e.longitud, count: 1 });
        });

        grupos.forEach((g) => {
          if (g.count < 3) return;
          const color = g.count >= 11 ? "#7f1d1d" : g.count >= 6 ? "#dc2626" : "#f97316";
          L.circle([g.lat, g.lng], {
            radius: g.count * 300,
            color,
            fillColor: color,
            fillOpacity: 0.35,
            weight: 1.5,
          })
            .bindPopup(`<b>🔥 Zona crítica</b><br>${g.count} emergencias en esta área`)
            .addTo(heatLayer);
        });
      });

    fetch("/api/rescatistas")
      .then((r) => r.json())
      .then((json) => {
        (json.data as Rescatista[]).forEach((r) => {
          if (r.latitud && r.longitud) {
            L.marker([r.latitud, r.longitud], { icon: rescatistaIcon })
              .bindPopup(
                `<b>${r.nombre}</b><br>${r.tipo}<br>Tel: ${r.telefono}`
              )
              .addTo(markersLayer);
          }
        });
      });

    fetch("/api/centros-acopio")
      .then((r) => r.json())
      .then((json) => {
        (json.data as CentroAcopio[]).forEach((c) => {
          L.marker([c.latitud, c.longitud], { icon: centroIcon })
            .bindPopup(
              `<b>${c.nombre}</b><br>${c.direccion}<br>Tel: ${c.telefono || "N/A"}`
            )
            .addTo(markersLayer);
        });
      });

    fetch("/api/stats")
      .then((r) => r.json())
      .then((json) => setStats(json.data));

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      heatLayerRef.current = null;
    };
  }, [loaded]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    const heatLayer = heatLayerRef.current;
    if (!map || !markersLayer || !heatLayer) return;

    if (viewMode === "calor") {
      map.removeLayer(markersLayer);
      if (!map.hasLayer(heatLayer)) heatLayer.addTo(map);
    } else {
      map.removeLayer(heatLayer);
      if (!map.hasLayer(markersLayer)) markersLayer.addTo(map);
    }
  }, [viewMode]);

  useEffect(() => {
    if (online) return;

    Promise.all([
      fetch("/api/emergencias").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/rescatistas").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/centros-acopio").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/stats").then((r) => r.json()).catch(() => ({ data: {} })),
    ]).then(([emerg, resc, centros, statsData]) => {
      setStats(statsData.data || {});

      const cards: MarkerCard[] = [
        ...((emerg.data as Emergencia[]) || []).map((e) => ({
          tipo: "emergencia" as const,
          titulo: `${e.tipo} - ${e.estado}`,
          subtitulo: e.descripcion,
          latitud: e.latitud,
          longitud: e.longitud,
        })),
        ...((resc.data as Rescatista[]) || [])
          .filter((r) => r.latitud && r.longitud)
          .map((r) => ({
            tipo: "rescatista" as const,
            titulo: r.nombre,
            subtitulo: `${r.tipo} · Tel: ${r.telefono}`,
            latitud: r.latitud!,
            longitud: r.longitud!,
          })),
        ...((centros.data as CentroAcopio[]) || []).map((c) => ({
          tipo: "centro" as const,
          titulo: c.nombre,
          subtitulo: c.direccion,
          latitud: c.latitud,
          longitud: c.longitud,
        })),
      ];

      setMarkers(cards);
    });
  }, [online]);

  const colorMap = {
    emergencia: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300", dot: "bg-red-500" },
    rescatista: { bg: "bg-green-100", text: "text-green-800", border: "border-green-300", dot: "bg-green-500" },
    centro: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300", dot: "bg-blue-500" },
  };

  const labelMap = {
    emergencia: "Emergencia",
    rescatista: "Rescatista",
    centro: "Centro de Acopio",
  };

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {[
          { label: "Emergencias", value: stats.total_emergencias || 0, color: "bg-red-100 text-red-800" },
          { label: "Rescatistas", value: stats.total_rescatistas || 0, color: "bg-green-100 text-green-800" },
          { label: "Centros Acopio", value: stats.total_centros || 0, color: "bg-blue-100 text-blue-800" },
          { label: "Subsidios", value: stats.total_subsidios || 0, color: "bg-amber-100 text-amber-800" },
        ].map((s) => (
          <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {online ? (
        <>
          {precaching && (
            <div className="text-xs text-blue-600 font-medium mb-2 animate-pulse">🗺️ Precargando mapas...</div>
          )}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <button
              type="button"
              onClick={() => setViewMode((v) => (v === "marcadores" ? "calor" : "marcadores"))}
              className="btn btn-secondary text-xs"
            >
              {viewMode === "marcadores" ? "🔥 Ver calor" : "📍 Ver marcadores"}
            </button>
            {viewMode === "calor" && (
              <div className="flex items-center gap-3 text-xs text-gray-600 bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5 flex-wrap">
                <span className="font-semibold text-orange-700">🔥 Zonas con más emergencias</span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-orange-500 rounded-full inline-block" /> 3-5
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-600 rounded-full inline-block" /> 6-10
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-900 rounded-full inline-block" /> 11+
                </span>
              </div>
            )}
          </div>
          <div ref={mapRef} className="w-full h-[500px] rounded-xl border border-gray-200 shadow" />
        </>
      ) : (
        <div>
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 mb-4 text-center">
            <p className="text-amber-800 font-medium text-sm">
              Mapa no disponible sin conexión · Usa la vista de Ciudades para ver información organizada
            </p>
            <Link
              href="/ciudades"
              className="inline-block mt-2 text-sm font-semibold text-amber-700 underline hover:text-amber-900"
            >
              Ir a Ciudades →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {markers.map((m, i) => {
              const c = colorMap[m.tipo];
              return (
                <div
                  key={i}
                  className={`${c.bg} ${c.border} border rounded-xl p-3`}
                >
                  <div className="flex items-start gap-2">
                    <span className={`${c.dot} w-3 h-3 rounded-full mt-1 shrink-0`} />
                    <div className="min-w-0">
                      <div className={`font-semibold text-sm ${c.text}`}>
                        {m.titulo}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">{m.subtitulo}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {m.latitud.toFixed(4)}, {m.longitud.toFixed(4)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.bg} ${c.text}`}>
                      {labelMap[m.tipo]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {markers.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-2">🗺️</div>
              <p>No se encontraron marcadores en caché</p>
              <p className="text-sm mt-1">Conéctate a internet para cargar el mapa</p>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-4 mt-3 text-xs text-gray-500 flex-wrap">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-red-500 rounded-full inline-block" /> Emergencias
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-green-500 rounded-full inline-block" /> Rescatistas
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-blue-500 rounded-full inline-block" /> Centros de Acopio
        </span>
      </div>
    </div>
  );
}

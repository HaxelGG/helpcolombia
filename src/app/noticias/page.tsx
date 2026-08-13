"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";
import { useOnlineStatus } from "@/hooks/useOfflineData";

interface Noticia {
  id: string;
  titulo: string;
  tipo: string;
  ciudad: string;
  prioridad: string;
  fuente: string;
  url: string;
  resumen: string;
  created_at: string;
}

const prioridadColor: Record<string, string> = {
  critica: "bg-red-600 text-white",
  alta: "bg-orange-500 text-white",
  media: "bg-yellow-500 text-black",
  informativa: "bg-blue-500 text-white",
};

const tipoIcono: Record<string, string> = {
  rescate: "🆘", heridos: "🏥", desaparecidos: "🔍", insumos: "📦",
  albergue: "🏠", acopio: "📋", alerta: "🚨", infraestructura: "🏗️",
  solidaridad: "🤝", otro: "📰",
};

const CIUDADES_FILTRO = ["Todas", "Pereira", "Cali", "Quibdó", "San José del Palmar", "Manizales", "Bogotá", "Medellín", "Nacional"];

export default function NoticiasPage() {
  const online = useOnlineStatus();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroCiudad, setFiltroCiudad] = useState("Todas");
  const [filtroPrioridad, setFiltroPrioridad] = useState("");

  useEffect(() => {
    fetch("/api/news?limit=50")
      .then((r) => r.json())
      .then((json) => setNoticias(json.data || []))
      .finally(() => setLoading(false));

    fetch("/api/cron/update-news").catch(() => {});

    const interval = setInterval(() => {
      fetch("/api/cron/update-news").catch(() => {});
      setTimeout(() => {
        fetch("/api/news?limit=50")
          .then((r) => r.json())
          .then((json) => setNoticias(json.data || []));
      }, 3000);
    }, 300000);
    return () => clearInterval(interval);
  }, []);

  const filtradas = useMemo(() => {
    return noticias.filter((n) => {
      if (filtroCiudad !== "Todas" && n.ciudad !== filtroCiudad) return false;
      if (filtroPrioridad && n.prioridad !== filtroPrioridad) return false;
      return true;
    });
  }, [noticias, filtroCiudad, filtroPrioridad]);

  const cityGroups = useMemo(() => {
    const groups: Record<string, Noticia[]> = {};
    for (const n of filtradas) {
      const c = n.ciudad || "Nacional";
      if (!groups[c]) groups[c] = [];
      groups[c].push(n);
    }
    const order = ["Pereira", "Cali", "San José del Palmar", "Quibdó", "Nacional"];
    return Object.entries(groups).sort((a, b) => {
      const ai = order.indexOf(a[0]); const bi = order.indexOf(b[0]);
      if (ai >= 0 && bi >= 0) return ai - bi;
      if (ai >= 0) return -1; if (bi >= 0) return 1;
      return a[0].localeCompare(b[0]);
    });
  }, [filtradas]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Noticias en Vivo</h1>
          <p className="text-gray-500 text-xs">Feed automático cada 5 min · Clasificado por IA · Organizado por ciudad</p>
        </div>
        <WhatsAppShare text="📰 Noticias en vivo del terremoto en Colombia M7.4 - Actualizado cada 5 minutos: helpcolombia.site/noticias" className="text-xs" />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CIUDADES_FILTRO.map((c) => (
          <button key={c} onClick={() => setFiltroCiudad(c)}
            className={`badge shrink-0 cursor-pointer transition-colors ${
              filtroCiudad === c ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >{c}</button>
        ))}
        <span className="w-px bg-gray-200 mx-0.5" />
        {["", "critica", "alta", "media"].map((p) => (
          <button key={p} onClick={() => setFiltroPrioridad(p)}
            className={`badge shrink-0 cursor-pointer transition-colors ${
              filtroPrioridad === p ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >{p || "Todas"}</button>
        ))}
      </div>

      {online ? (
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          {loading ? "Cargando..." : `${filtradas.length} noticias · Live`}
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          No hay conexión a internet. Las noticias en vivo requieren conexión. Los datos de emergencia (SOS, albergues, contactos) sí están disponibles sin conexión.
        </div>
      )}

      {!online ? null : loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-gray-100 animate-pulse rounded-xl h-20" />
          ))}
        </div>
      ) : filtradas.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <div className="text-3xl mb-2">📭</div>
          <p className="text-sm">No hay noticias aún. El sistema se actualiza cada 5 minutos.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {cityGroups.map(([ciudad, items]) => (
            <div key={ciudad}>
              <h3 className="text-sm font-bold text-gray-800 pb-1 mb-2 border-b-2 sticky top-12 sm:top-14 bg-gray-50 z-10" style={{ borderColor: "#CE1126" }}>
                📍 {ciudad} ({items.length})
              </h3>
              <div className="space-y-2">
                {items.map((n, i) => (
                  <motion.a
                    key={n.id}
                    href={n.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="card block no-underline"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-lg shrink-0">{tipoIcono[n.tipo] || "📰"}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          <span className={`badge ${prioridadColor[n.prioridad] || "bg-gray-100"}`}>
                            {n.prioridad}
                          </span>
                          <span className="text-xs text-gray-400">{n.fuente}</span>
                          <span className="text-xs text-gray-400">{new Date(n.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 line-clamp-2">{n.titulo}</p>
                        {n.resumen && n.resumen !== n.titulo && (
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{n.resumen}</p>
                        )}
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

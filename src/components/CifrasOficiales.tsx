"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Cifra {
  id: string;
  metrica: string;
  valor: number;
  unidad: string | null;
  fuente: string;
  fecha_actualizacion: string | null;
  created_at?: string;
}

const METRICA_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  fallecidos: { label: "Fallecidos", icon: "🕊️", color: "#1a1a1a" },
  heridos: { label: "Heridos", icon: "🏥", color: "#CE1126" },
  desaparecidos: { label: "Desaparecidos", icon: "🔍", color: "#ea580c" },
  desaparecidos_ciudadanos: { label: "En Búsqueda Ciudadana", icon: "👥", color: "#dc2626" },
  familias_afectadas: { label: "Familias Afectadas", icon: "👨‍👩‍👧", color: "#003893" },
  viviendas_destruidas: { label: "Viviendas Destruidas", icon: "🏚️", color: "#7c3aed" },
  edificios_colapsados: { label: "Edificios Colapsados", icon: "🏢", color: "#b45309" },
  damnificados: { label: "Damnificados", icon: "🧑‍🤝‍🧑", color: "#0d9488" },
};

export default function CifrasOficiales() {
  const [cifras, setCifras] = useState<Cifra[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cifras-oficiales")
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.length) {
          // Keep only the latest per metrica (simplest: first occurrence wins since ordered DESC)
          const latest: Record<string, Cifra> = {};
          for (const c of json.data as Cifra[]) {
            if (!latest[c.metrica]) {
              latest[c.metrica] = c;
            }
          }
          setCifras(Object.values(latest));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || cifras.length === 0) return null;

  return (
    <section className="bg-white border-2 border-gray-200 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏛️</span>
          <div>
            <h2 className="font-bold text-sm sm:text-base text-gray-900">Cifras Oficiales del Gobierno</h2>
            <p className="text-[10px] text-gray-500">Fuente: UNGRD · Presidencia de la República · 12 agosto 2026</p>
          </div>
        </div>
        <a href="https://portal.gestiondelriesgo.gov.co/" target="_blank" rel="noopener noreferrer"
          className="text-[10px] text-blue-600 underline font-medium">
          Ver fuente oficial →
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {cifras.map((c, i) => {
          const meta = METRICA_LABELS[c.metrica] || { label: c.metrica, icon: "📊", color: "#666" };
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-3 text-center"
              style={{ backgroundColor: `${meta.color}10`, border: `1.5px solid ${meta.color}30` }}
            >
              <div className="text-lg mb-0.5">{meta.icon}</div>
              <div className="text-xl sm:text-2xl font-extrabold" style={{ color: meta.color }}>
                {c.valor.toLocaleString("es-CO")}
              </div>
              <div className="text-[10px] font-bold text-gray-700">{meta.label}</div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

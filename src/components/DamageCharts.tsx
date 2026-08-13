"use client";

import { useEffect, useState } from "react";

interface SondeoData {
  total_reportes: number;
  ciudades_afectadas: number;
  valor_estimado_total: number;
  por_ciudad: { ciudad: string; reportes: number }[];
  por_tipo: { tipo_bien: string; reportes: number }[];
  por_nivel: { nivel_dano: string; reportes: number }[];
}

const COLORES_TIPO: Record<string, string> = {
  vivienda: "#CE1126",
  negocio: "#003893",
  vehiculo: "#059669",
  cultivos_ganado: "#65a30d",
  enseres: "#7c3aed",
  otro: "#64748b",
};

const LABELS_TIPO: Record<string, string> = {
  vivienda: "Vivienda",
  negocio: "Negocio",
  vehiculo: "Vehículo",
  cultivos_ganado: "Cultivos/Ganado",
  enseres: "Enseres",
  otro: "Otro",
};

const LABELS_NIVEL: Record<string, string> = {
  destruido_total: "Destruido total",
  destruido_parcial: "Destruido parcial",
  danos_menores: "Daños menores",
};

function formatCOP(valor: number): string {
  if (valor >= 1_000_000_000) return `$${(valor / 1_000_000_000).toFixed(1)}B`;
  if (valor >= 1_000_000) return `$${(valor / 1_000_000).toFixed(0)}M`;
  return `$${valor.toLocaleString("es-CO")}`;
}

export default function DamageCharts() {
  const [data, setData] = useState<SondeoData | null>(null);

  useEffect(() => {
    fetch("/api/sondeo?agregados=true")
      .then((r) => r.json())
      .then((json) => { if (json.data) setData(json.data); })
      .catch(() => {});
  }, []);

  if (!data || data.total_reportes === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center text-gray-400">
        <div className="text-3xl mb-2">📊</div>
        <p className="text-sm">Aún no hay reportes de daños para graficar</p>
      </div>
    );
  }

  const maxCiudad = Math.max(...data.por_ciudad.map((c) => c.reportes), 1);
  const maxTipo = Math.max(...data.por_tipo.map((t) => t.reportes), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Por ciudad */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <h3 className="font-bold text-sm text-gray-900 mb-1">Daños por Ciudad</h3>
        <p className="text-[10px] text-gray-400 mb-3">{data.total_reportes} reportes · {data.ciudades_afectadas} ciudades · {formatCOP(data.valor_estimado_total)} estimado</p>
        <div className="space-y-2.5">
          {data.por_ciudad.slice(0, 8).map((c) => {
            const pct = Math.round((c.reportes / maxCiudad) * 100);
            return (
              <div key={c.ciudad}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-medium text-gray-700">{c.ciudad}</span>
                  <span className="text-gray-500">{c.reportes}</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: "linear-gradient(90deg, #CE1126, #F4C430)" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Por tipo */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4">
        <h3 className="font-bold text-sm text-gray-900 mb-3">Tipo de Bien Dañado</h3>
        <div className="space-y-2.5">
          {data.por_tipo.map((t) => {
            const pct = Math.round((t.reportes / maxTipo) * 100);
            return (
              <div key={t.tipo_bien}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-medium text-gray-700">{LABELS_TIPO[t.tipo_bien] || t.tipo_bien}</span>
                  <span className="text-gray-500">{t.reportes}</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: COLORES_TIPO[t.tipo_bien] || "#666" }} />
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="font-bold text-sm text-gray-900 mt-5 mb-3">Nivel de Daño</h3>
        <div className="grid grid-cols-3 gap-2">
          {data.por_nivel.map((n) => (
            <div key={n.nivel_dano} className="text-center rounded-xl p-2.5 border border-gray-100">
              <div className="text-lg font-extrabold" style={{ color: n.nivel_dano === "destruido_total" ? "#CE1126" : n.nivel_dano === "destruido_parcial" ? "#ea580c" : "#ca8a04" }}>
                {n.reportes}
              </div>
              <div className="text-[9px] font-medium text-gray-500">{LABELS_NIVEL[n.nivel_dano] || n.nivel_dano}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

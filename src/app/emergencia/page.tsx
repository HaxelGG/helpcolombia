"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import type { CiudadEmergencia } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";
import WhatsAppShare from "@/components/WhatsAppShare";

const nacionales = [
  { numero: "123", label: "Emergencias", icon: "🚨" },
  { numero: "119", label: "Bomberos", icon: "🔥" },
  { numero: "112", label: "Policía", icon: "👮" },
  { numero: "132", label: "Cruz Roja", icon: "❤️" },
  { numero: "144", label: "Defensa Civil", icon: "🛡️" },
];

const tipoServicio: { key: keyof Pick<CiudadEmergencia, "bomberos" | "policia" | "alcaldia" | "cruz_roja" | "defensa_civil" | "gestion_riesgo" | "hospital">; label: string; icon: string; color: string }[] = [
  { key: "bomberos", label: "Bomberos", icon: "🔥", color: "bg-red-50 text-red-800 border-red-200" },
  { key: "policia", label: "Policía", icon: "👮", color: "bg-blue-50 text-blue-800 border-blue-200" },
  { key: "alcaldia", label: "Alcaldía", icon: "🏛️", color: "bg-yellow-50 text-yellow-800 border-yellow-200" },
  { key: "cruz_roja", label: "Cruz Roja", icon: "❤️", color: "bg-rose-50 text-rose-800 border-rose-200" },
  { key: "defensa_civil", label: "Defensa Civil", icon: "🛡️", color: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { key: "gestion_riesgo", label: "Gestión del Riesgo", icon: "⚠️", color: "bg-orange-50 text-orange-800 border-orange-200" },
  { key: "hospital", label: "Hospital", icon: "🏥", color: "bg-emerald-50 text-emerald-800 border-emerald-200" },
];

function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="h-5 w-3/4 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-1/2 bg-gray-100 rounded mb-3" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 bg-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0, 0, 0.2, 1] as const } },
};

export default function EmergenciaPage() {
  const { data: ciudades, loading } = useOfflineData<CiudadEmergencia>("/api/ciudades-emergencia");
  const [busqueda, setBusqueda] = useState("");

  const filtradas = useMemo(() => {
    const q = busqueda.toLowerCase().trim();
    if (!q) return ciudades;
    return ciudades.filter(
      (c) =>
        c.ciudad.toLowerCase().includes(q) ||
        c.departamento.toLowerCase().includes(q)
    );
  }, [ciudades, busqueda]);

  const telefonosValidos = (ciudad: CiudadEmergencia) =>
    tipoServicio.filter((t) => ciudad[t.key] && ciudad[t.key]!.trim() !== "");

  return (
    <div className="space-y-5 sm:space-y-6 pb-8">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900">
          Números de Emergencia 🇨🇴
        </h1>
        <WhatsAppShare text="🚨 Emergencia Terremoto Colombia M7.4 - Línea 123 | Bomberos 119 | Cruz Roja 132 | Defensa Civil 144 - helpcolombia.site" className="mt-2" />
        <p className="text-gray-500 mt-1 text-xs sm:text-sm">
          Líneas de atención por ciudad y departamento
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500 rounded-xl p-4 sm:p-5 shadow-lg shadow-red-500/20"
      >
        <h2 className="text-white font-bold text-sm sm:text-base mb-3 flex items-center gap-2">
          <span>📞</span> Números Nacionales de Emergencia
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {nacionales.map((n) => (
            <a
              key={n.numero}
              href={`tel:${n.numero}`}
              className="flex flex-col items-center gap-1 bg-white/20 backdrop-blur-sm rounded-lg p-2.5 sm:p-3 hover:bg-white/30 transition-colors"
            >
              <span className="text-xl sm:text-2xl">{n.icon}</span>
              <span className="text-white font-bold text-lg sm:text-xl tracking-wide">{n.numero}</span>
              <span className="text-white/80 text-[10px] sm:text-xs">{n.label}</span>
            </a>
          ))}
        </div>
      </motion.div>

      <div className="relative">
        <input
          type="text"
          placeholder="Buscar por ciudad o departamento..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="input pl-9"
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filtradas.length === 0 ? (
        <div className="text-center py-12">
          <span className="text-4xl block mb-3">🔎</span>
          <h3 className="text-lg font-bold text-gray-700 mb-1">Sin resultados</h3>
          <p className="text-gray-500 text-xs">
            {busqueda
              ? `No se encontraron ciudades para "${busqueda}"`
              : "No hay datos de emergencia disponibles por el momento"}
          </p>
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
        >
          {filtradas.map((ciudad) => {
            const telefonos = telefonosValidos(ciudad);
            return (
              <motion.div
                key={ciudad.id}
                variants={cardItem}
                className="card"
              >
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{ciudad.ciudad}</h3>
                  <p className="text-gray-500 text-xs">{ciudad.departamento}</p>
                </div>

                {telefonos.length === 0 ? (
                  <p className="text-gray-400 text-xs italic">Sin números registrados</p>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {telefonos.map((servicio) => (
                      <a
                        key={servicio.key}
                        href={`tel:${ciudad[servicio.key]}`}
                        className={`flex flex-col items-center justify-center gap-0.5 rounded-lg p-2 border transition hover:scale-[1.03] cursor-pointer ${servicio.color}`}
                      >
                        <span className="text-base">{servicio.icon}</span>
                        <span className="font-bold text-xs tracking-tight">{ciudad[servicio.key]}</span>
                        <span className="text-[9px] leading-tight text-center opacity-80">{servicio.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                {ciudad.linea_emergencia && (
                  <a
                    href={`tel:${ciudad.linea_emergencia}`}
                    className="btn btn-primary w-full mt-2 py-2 font-bold text-xs sm:text-sm"
                  >
                    📞 Llamar Línea de Emergencia
                  </a>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

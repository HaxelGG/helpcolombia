"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Alerta } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";
import WhatsAppShare from "@/components/WhatsAppShare";

const nivelColor: Record<string, string> = {
  roja: "bg-red-600 text-white",
  naranja: "bg-orange-500 text-white",
  amarilla: "bg-yellow-500 text-black",
  verde: "bg-green-600 text-white",
  informativo: "bg-blue-500 text-white",
};

const nivelLabel: Record<string, string> = {
  roja: "ALERTA ROJA",
  naranja: "ALERTA NARANJA",
  amarilla: "ALERTA AMARILLA",
  verde: "NORMALIDAD",
  informativo: "INFORMATIVO",
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export default function AlertasPage() {
  const { data: alertas, loading } = useOfflineData<Alerta>("/api/alertas?activa=true");
  const [filtro, setFiltro] = useState("");

  const filtered = filtro ? alertas.filter((a) => a.tipo === filtro || a.nivel === filtro) : alertas;

  return (
    <motion.div
      className="space-y-4 sm:space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Alertas Activas</h1>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
          </span>
        </div>
        <WhatsAppShare text="⚠️ Alertas activas Terremoto Colombia M7.4 - Réplicas, sismos, clima y volcanes en tiempo real - helpcolombia.site" className="mb-1" />
        <p className="text-gray-500 text-xs">Actividad sísmica, volcánica y emergencias activas</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-red-50 border border-red-300 rounded-lg p-3 text-xs sm:text-sm"
      >
        <strong className="text-red-800">Fuente oficial:</strong>{" "}
        Datos del Servicio Geológico Colombiano (SGC).{" "}
        <a href="https://www.sgc.gov.co" target="_blank" rel="noopener noreferrer" className="text-red-600 underline">
          Visitar SGC para información actualizada
        </a>
      </motion.div>

      <div className="flex gap-1.5 flex-wrap">
        {["", "sismo", "volcan", "roja", "naranja"].map((f) => (
          <motion.button
            key={f}
            onClick={() => setFiltro(f)}
            whileTap={{ scale: 0.95 }}
            className={`badge cursor-pointer transition-colors ${
              filtro === f ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {f === "" ? "Todas" : f === "sismo" ? "Sismos" : f === "volcan" ? "Volcanes" : f.toUpperCase()}
          </motion.button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-500 p-6 text-xs">Cargando alertas...</div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-green-50 border border-green-200 rounded-lg p-6 text-center"
        >
          <div className="text-3xl mb-1">&#10004;</div>
          <p className="text-green-800 font-medium text-sm">No hay alertas activas en este momento</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-3"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {filtered.map((a) => (
            <motion.div
              key={a.id}
              variants={cardVariants}
              className={`card border-l-4 ${
                a.nivel === "roja"
                  ? "border-red-600"
                  : a.nivel === "naranja"
                  ? "border-orange-500"
                  : a.nivel === "amarilla"
                  ? "border-yellow-500"
                  : "border-blue-500"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className={`badge ${nivelColor[a.nivel] || "bg-gray-100"}`}>
                      {nivelLabel[a.nivel] || a.nivel}
                    </span>
                    <span className="badge bg-gray-100 text-gray-400 capitalize">
                      {a.tipo === "volcan" ? "Volcán" : a.tipo === "sismo" ? "Sismo" : a.tipo}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm sm:text-base break-words">{a.titulo}</h3>
                  <p className="text-[13px] text-gray-600 mt-1">{a.descripcion}</p>
                  {a.fuente && (
                    <p className="text-xs text-gray-400 mt-1.5">
                      Fuente: {a.fuente}
                    </p>
                  )}
                  {a.latitud && a.longitud && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Coordenadas: {a.latitud.toFixed(4)}, {a.longitud.toFixed(4)}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card"
      >
        <h2 className="font-bold text-gray-900 mb-2 text-sm">Enlaces oficiales de monitoreo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <a href="https://www.sgc.gov.co/sismos" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline py-1 text-xs">
            SGC - Sismos en tiempo real
          </a>
          <a href="https://www.sgc.gov.co/volcanes" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline py-1 text-xs">
            SGC - Actividad volcánica
          </a>
          <a href="https://www.ideam.gov.co" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline py-1 text-xs">
            IDEAM - Alertas climáticas
          </a>
          <a href="https://www.sgc.gov.co" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline py-1 text-xs">
            SGC - Boletines extraordinarios
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

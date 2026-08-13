"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Urgencia } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";

const tiposUrgencia = [
  { value: "persona_atrapada", label: "Persona Atrapada bajo escombros" },
  { value: "desaparecido", label: "Persona Desaparecida" },
  { value: "herido_grave", label: "Herido Grave necesita evacuación" },
  { value: "sin_alimentos", label: "Familia sin alimentos ni agua" },
  { value: "sin_refugio", label: "Familia sin refugio / intemperie" },
  { value: "medicamentos", label: "Necesita medicamentos urgentes" },
  { value: "bebe", label: "Bebé / Niño pequeño sin suministros" },
  { value: "adulto_mayor", label: "Adulto mayor necesita asistencia" },
  { value: "otro", label: "Otra urgencia" },
];

const formVariants = {
  hidden: { opacity: 0, scale: 0.95, y: -10 },
  visible: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: -10 },
};

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const listItem = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
};

const CITY_ORDER: Record<string, number> = {
  "Pereira": 0,
  "Cali": 1,
  "San José del Palmar": 2,
  "Quibdó": 3,
  "Nacional": 4,
};

function sortCities(a: string, b: string): number {
  const orderA = CITY_ORDER[a] ?? 999;
  const orderB = CITY_ORDER[b] ?? 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.localeCompare(b, "es");
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `hace ${hours} ${hours === 1 ? "hora" : "horas"}`;
  const days = Math.floor(hours / 24);
  return `hace ${days} ${days === 1 ? "día" : "días"}`;
}

function prioridadBorderColor(prioridad: string): string {
  switch (prioridad) {
    case "critica": return "border-red-600";
    case "alta": return "border-orange-500";
    case "media": return "border-yellow-500";
    case "baja": return "border-blue-400";
    default: return "border-gray-300";
  }
}

function prioridadBgGradient(prioridad: string): string {
  if (prioridad === "critica") return "bg-gradient-to-r from-red-50/70 to-white";
  if (prioridad === "alta") return "bg-gradient-to-r from-orange-50/40 to-white";
  return "";
}

export default function UrgenciasPage() {
  const [refresh, setRefresh] = useState(0);
  const { data: urgencias, loading, mutate } = useOfflineData<Urgencia>(`/api/urgencias?_r=${refresh}`);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    tipo: "persona_atrapada",
    descripcion: "",
    nombre_contacto: "",
    telefono_contacto: "",
    latitud: "",
    longitud: "",
    direccion: "",
    ciudad: "",
    prioridad: "alta",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await mutate("POST", {
      ...form,
      latitud: form.latitud ? parseFloat(form.latitud) : null,
      longitud: form.longitud ? parseFloat(form.longitud) : null,
    });
    if (res && !("ok" in res)) {
      setSuccess(true);
      setShowForm(false);
      setForm({ tipo: "persona_atrapada", descripcion: "", nombre_contacto: "", telefono_contacto: "", latitud: "", longitud: "", direccion: "", ciudad: "", prioridad: "alta" });
      setRefresh((r) => r + 1);
    } else if (res && "offline" in res) {
      setSuccess(true);
      setShowForm(false);
      setForm({ tipo: "persona_atrapada", descripcion: "", nombre_contacto: "", telefono_contacto: "", latitud: "", longitud: "", direccion: "", ciudad: "", prioridad: "alta" });
    }
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 5000);
  };

  const prioridadColor: Record<string, string> = {
    critica: "bg-red-600 text-white",
    alta: "bg-orange-500 text-white",
    media: "bg-yellow-500 text-black",
    baja: "bg-blue-500 text-white",
  };

  const prioridadLabel: Record<string, string> = {
    critica: "CRÍTICA",
    alta: "ALTA",
    media: "MEDIA",
    baja: "BAJA",
  };

  const estadoColor: Record<string, string> = {
    pendiente: "bg-yellow-100 text-yellow-800",
    en_proceso: "bg-blue-100 text-blue-800",
    atendida: "bg-green-100 text-green-800",
    cerrada: "bg-gray-100 text-gray-800",
  };

  const estadoLabel: Record<string, string> = {
    pendiente: "pendiente",
    en_proceso: "en proceso",
    atendida: "atendida",
    cerrada: "cerrada",
  };

  const cityGroups = useMemo(() => {
    const groups: Record<string, Urgencia[]> = {};
    for (const u of urgencias) {
      const city = u.ciudad?.trim() || "Nacional";
      if (!groups[city]) groups[city] = [];
      groups[city].push(u);
    }
    return groups;
  }, [urgencias]);

  const sortedCities = useMemo(() => {
    return Object.keys(cityGroups).sort(sortCities);
  }, [cityGroups]);

  return (
    <motion.div
      className="space-y-4 sm:space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Urgencias - Personas por Rescatar</h1>
          <p className="text-gray-500 text-xs">Reporta personas atrapadas, desaparecidas o en situación crítica</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary text-sm w-full sm:w-auto"
        >
          {showForm ? "Cancelar" : "Reportar Urgencia"}
        </button>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-green-50 border border-green-300 text-green-800 rounded-lg p-3 text-xs"
          >
            Urgencia reportada. Los equipos de rescate serán notificados.
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-red-50 border border-red-300 rounded-lg p-3 text-xs text-red-900"
      >
        <strong>ATENCIÓN:</strong> Esta sección es para reportar personas en peligro inmediato o con necesidades urgentes.
        Para emergencias que no sean de vida o muerte, usa la sección <strong>SOS</strong>.
        Si es una emergencia médica inmediata, llama al <strong>123</strong>.
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            onSubmit={handleSubmit}
            variants={formVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="card space-y-3"
          >
            <h2 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
              <span className="inline-block w-2 h-2 bg-red-600 rounded-full" />
              Reportar Persona en Urgencia
            </h2>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de urgencia</label>
              <select value={form.tipo} onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))} className="input" required>
                {tiposUrgencia.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nivel de prioridad</label>
              <select value={form.prioridad} onChange={(e) => setForm((f) => ({ ...f, prioridad: e.target.value }))} className="input">
                <option value="critica">CRÍTICA - Peligro de vida inmediato</option>
                <option value="alta">ALTA - Riesgo significativo</option>
                <option value="media">MEDIA - Necesidad urgente pero no vital</option>
                <option value="baja">BAJA - Atención requerida pronto</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Descripción detallada</label>
              <textarea value={form.descripcion} onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))} className="input" rows={3} required placeholder="Describe la situación: cuántas personas, condición, ubicación exacta, tiempo que llevan esperando..." />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nombre contacto</label>
                <input type="text" value={form.nombre_contacto} onChange={(e) => setForm((f) => ({ ...f, nombre_contacto: e.target.value }))} className="input" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Teléfono</label>
                <input type="tel" value={form.telefono_contacto} onChange={(e) => setForm((f) => ({ ...f, telefono_contacto: e.target.value }))} className="input" required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Ciudad / Municipio</label>
              <input type="text" value={form.ciudad} onChange={(e) => setForm((f) => ({ ...f, ciudad: e.target.value }))} className="input" placeholder="Ej: Cali, Pereira, Manizales..." />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Dirección o punto de referencia</label>
              <input type="text" value={form.direccion} onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))} className="input" placeholder="Dirección, barrio, punto de referencia..." />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3 rounded-lg font-bold text-sm">
              {submitting ? "Reportando..." : "REPORTAR URGENCIA"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        <h2 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
          </span>
          Urgencias Reportadas ({urgencias.length})
        </h2>
        {loading ? (
          <div className="text-center text-gray-500 p-4 text-xs">Cargando...</div>
        ) : urgencias.length === 0 ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center text-green-800 text-xs">
            No hay urgencias reportadas
          </div>
        ) : (
          <div className="space-y-3">
            {sortedCities.map((ciudad) => {
              const items = cityGroups[ciudad];
              return (
                <div key={ciudad} className="mb-3">
                  <h3 className="text-sm font-bold text-gray-800 pb-1 mb-2 border-b-2" style={{ borderColor: "#CE1126" }}>
                    📍 {ciudad} ({items.length} urgencias)
                  </h3>
                  <motion.div
                    className="space-y-2"
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                  >
                    {items.map((u) => (
                      <motion.div
                        key={u.id}
                        variants={listItem}
                        className={`card border-l-4 ${prioridadBorderColor(u.prioridad)} ${prioridadBgGradient(u.prioridad)}`}
                      >
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1.5">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1 mb-1">
                              <span className={`badge ${prioridadColor[u.prioridad] || "bg-gray-100"}`}>
                                {prioridadLabel[u.prioridad] || u.prioridad}
                              </span>
                              <span className="badge bg-gray-100 text-gray-700">
                                {u.tipo.replace(/_/g, " ")}
                              </span>
                              <span className={`badge font-medium ${estadoColor[u.estado] || "bg-gray-100"}`}>
                                {estadoLabel[u.estado] || u.estado}
                              </span>
                              {(u.estado === "atendida" || u.estado === "cerrada") && (
                                <span className="text-green-600 text-xs flex items-center gap-0.5" title="Verificada">
                                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold text-gray-900 mt-0.5 break-words">{u.descripcion}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5 text-[10px] sm:text-xs text-gray-500">
                              <span>{u.nombre_contacto}</span>
                              <span>{u.telefono_contacto}</span>
                              {u.ciudad && <span className="font-medium">{u.ciudad}</span>}
                              {u.direccion && (
                                <span className="break-all flex items-center gap-0.5">
                                  <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                                  {u.direccion}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">{timeAgo(u.created_at)}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Emergencia, TiposEmergencia } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";

const tiposEmergencia: { value: TiposEmergencia; label: string }[] = [
  { value: "persona_atrapada", label: "Persona Atrapada" },
  { value: "herido", label: "Herido" },
  { value: "desaparecido", label: "Desaparecido" },
  { value: "incendio", label: "Incendio" },
  { value: "inundacion", label: "Inundación" },
  { value: "derrrumbe", label: "Derrrumbe" },
  { value: "otro", label: "Otro" },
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
};

function parseCity(direccion?: string): string {
  if (!direccion) return "Nacional";
  const parts = direccion.split(",");
  const last = parts[parts.length - 1].trim();
  return last || "Nacional";
}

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

function tipoBorderColor(tipo: string): string {
  switch (tipo) {
    case "persona_atrapada":
    case "desaparecido":
    case "incendio":
      return "border-red-600";
    case "herido":
    case "derrrumbe":
      return "border-orange-500";
    case "inundacion":
      return "border-yellow-500";
    default:
      return "border-blue-400";
  }
}

function tipoBgGradient(tipo: string): string {
  if (tipo === "persona_atrapada" || tipo === "desaparecido") {
    return "bg-gradient-to-r from-red-50/60 to-white";
  }
  return "";
}

type FiltroEstado = "todas" | "pendiente" | "en_proceso" | "atendida" | "cerrada";
type SortBy = "recientes" | "antiguos" | "prioridad";

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "recientes", label: "Más recientes" },
  { value: "antiguos", label: "Más antiguos" },
  { value: "prioridad", label: "Mayor prioridad" },
];

export default function SOSPage() {
  const { data: emergencias, loading: loadingEmergencias, mutate } = useOfflineData<Emergencia>("/api/emergencias");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todas");
  const [filtroTipo, setFiltroTipo] = useState<string>("todas");
  const [filtroCiudad, setFiltroCiudad] = useState<string>("todas");
  const [sortBy, setSortBy] = useState<SortBy>("recientes");
  const [closingIds, setClosingIds] = useState<Set<string>>(new Set());

  const [form, setForm] = useState({
    tipo: "persona_atrapada",
    descripcion: "",
    nombre_contacto: "",
    telefono_contacto: "",
    latitud: 4.5709,
    longitud: -74.2973,
    direccion: "",
    ciudad: "",
    foto: null as File | null,
  });

  const detectCity = (lat: number, lng: number) => {
    const cities = [
      { n: "Pereira", lat: 4.8087, lng: -75.6906 },
      { n: "Cali", lat: 3.4516, lng: -76.5319 },
      { n: "Quibdó", lat: 5.6947, lng: -76.6547 },
      { n: "San José del Palmar", lat: 4.8953, lng: -76.2453 },
      { n: "Manizales", lat: 5.0667, lng: -75.5167 },
      { n: "Armenia", lat: 4.5339, lng: -75.6811 },
      { n: "Bogotá", lat: 4.6097, lng: -74.0817 },
      { n: "Medellín", lat: 6.2476, lng: -75.5658 },
    ];
    let closest = cities[0];
    let minDist = Infinity;
    for (const c of cities) {
      const d = Math.sqrt((lat - c.lat)**2 + (lng - c.lng)**2);
      if (d < minDist) { minDist = d; closest = c; }
    }
    return closest.n;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let tipoAI = form.tipo;
    let prioridadAI = "alta";
    try {
      const classifyRes = await fetch("/api/ai/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descripcion: form.descripcion }),
      });
      if (classifyRes.ok) {
        const result = await classifyRes.json();
        if (result.tipo) tipoAI = result.tipo;
        if (result.prioridad) prioridadAI = result.prioridad;
      }
    } catch {}

    let fotoUrl: string | null = null;
    if (form.foto && form.foto.size < 500000) {
      const reader = new FileReader();
      fotoUrl = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(form.foto!);
      });
    }

    const body = {
      tipo: tipoAI,
      descripcion: form.descripcion,
      nombre_contacto: form.nombre_contacto,
      telefono_contacto: form.telefono_contacto,
      latitud: form.latitud,
      longitud: form.longitud,
      direccion: form.direccion || undefined,
      ciudad: form.ciudad || undefined,
      foto_url: fotoUrl,
      estado: prioridadAI === "critica" ? "pendiente" : "pendiente",
    };

    const result = await mutate("POST", body);
    if (result?.data || result?.offline) {
      setSuccess(true);
      setShowForm(false);
      setForm({
        tipo: "persona_atrapada",
        descripcion: "",
        nombre_contacto: "",
        telefono_contacto: "",
        latitud: 4.5709,
        longitud: -74.2973,
        direccion: "",
        ciudad: "",
        foto: null,
      });
    }
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 5000);
  };

  const handleEncontrada = useCallback(async (id: string) => {
    setClosingIds((prev) => new Set(prev).add(id));
    try {
      await fetch(`/api/emergencias/estado?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "cerrada" }),
      });
      await mutate("GET");
    } catch {}
  }, [mutate]);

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

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setForm((f) => ({ ...f, latitud: pos.coords.latitude, longitud: pos.coords.longitude, ciudad: detectCity(pos.coords.latitude, pos.coords.longitude) })),
        () => alert("No se pudo obtener la ubicación. Ingresa las coordenadas manualmente.")
      );
    }
  };

  const filteredEmergencias = useMemo(() => {
    let result = emergencias;
    if (filtroEstado !== "todas") result = result.filter((e) => e.estado === filtroEstado);
    if (filtroTipo !== "todas") result = result.filter((e) => e.tipo === filtroTipo);
    if (filtroCiudad !== "todas") result = result.filter((e) => parseCity(e.direccion as string | undefined) === filtroCiudad);
    return result.sort((a, b) => {
      if (sortBy === "recientes") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === "antiguos") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === "prioridad") {
        const pa = a.estado === "pendiente" ? 0 : a.estado === "en_proceso" ? 1 : a.estado === "atendida" ? 2 : 3;
        const pb = b.estado === "pendiente" ? 0 : b.estado === "en_proceso" ? 1 : b.estado === "atendida" ? 2 : 3;
        return pa - pb || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return 0;
    });
  }, [emergencias, filtroEstado, filtroTipo, filtroCiudad, sortBy]);

  const cityGroups = useMemo(() => {
    const groups: Record<string, Emergencia[]> = {};
    for (const e of filteredEmergencias) {
      const city = parseCity(e.direccion as string | undefined);
      if (!groups[city]) groups[city] = [];
      groups[city].push(e);
    }
    return groups;
  }, [filteredEmergencias]);

  const sortedCities = useMemo(() => {
    return Object.keys(cityGroups).sort(sortCities);
  }, [cityGroups]);

  const availableCities = useMemo(() => {
    const cities = new Set<string>();
    for (const e of emergencias) {
      cities.add(parseCity(e.direccion as string | undefined));
    }
    return Array.from(cities).sort(sortCities);
  }, [emergencias]);

  const estadoFiltros: { value: FiltroEstado; label: string }[] = [
    { value: "todas", label: "Todas" },
    { value: "pendiente", label: "Pendientes" },
    { value: "en_proceso", label: "En Proceso" },
    { value: "atendida", label: "Atendidas" },
    { value: "cerrada", label: "Cerradas" },
  ];

  const tipoFiltros: { value: string; label: string }[] = [
    { value: "todas", label: "Todos" },
    ...tiposEmergencia.map(t => ({ value: t.value, label: t.label })),
  ];

  return (
    <motion.div
      className="space-y-4 sm:space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">SOS - Emergencias</h1>
          <p className="text-gray-500 text-xs">Reporta y monitorea emergencias activas</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary text-sm w-full sm:w-auto"
        >
          {showForm ? "Cancelar" : "Reportar Emergencia"}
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
            Emergencia reportada exitosamente. Los equipos de rescate serán notificados.
          </motion.div>
        )}
      </AnimatePresence>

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
              Nueva Emergencia
            </h2>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de emergencia</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))}
                className="input"
                required
              >
                {tiposEmergencia.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Descripción</label>
              <textarea
                value={form.descripcion}
                onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
                className="input"
                rows={3}
                required
                placeholder="Describe la situación, cuántas personas, ubicación exacta..."
              />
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

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Latitud</label>
                <input type="number" step="any" value={form.latitud} onChange={(e) => setForm((f) => ({ ...f, latitud: parseFloat(e.target.value) }))} className="input" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Longitud</label>
                <input type="number" step="any" value={form.longitud} onChange={(e) => setForm((f) => ({ ...f, longitud: parseFloat(e.target.value) }))} className="input" required />
              </div>
            </div>

            <button type="button" onClick={handleGetLocation} className="text-blue-600 text-xs cursor-pointer hover:text-blue-800 underline">
              Usar mi ubicación actual
            </button>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Dirección (opcional)</label>
              <input type="text" value={form.direccion} onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))} className="input" />

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Ciudad</label>
              <input type="text" value={form.ciudad} onChange={(e) => setForm((f) => ({ ...f, ciudad: e.target.value }))} className="input" placeholder="Se detecta automáticamente con GPS" />
            </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Foto de la emergencia (opcional)</label>
              <input type="file" accept="image/*" capture="environment" onChange={(e) => { const file = e.target.files?.[0]; if (file) setForm(f => ({ ...f, foto: file })); }} className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-red-100 file:text-red-800 hover:file:bg-red-200" />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3 rounded-lg font-bold text-sm">
              {submitting ? "Enviando..." : "Reportar Emergencia"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="card p-3 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-sm font-bold text-gray-700">Filtros</h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortBy)}
            className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white cursor-pointer w-full sm:w-auto"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div>
          <p className="text-[10px] font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Estado</p>
          <div className="flex gap-1 flex-wrap">
            {estadoFiltros.map((f) => (
              <button
                key={f.value}
                onClick={() => setFiltroEstado(f.value)}
                className={`badge cursor-pointer transition-colors ${
                  filtroEstado === f.value
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Tipo</p>
          <div className="flex gap-1 flex-wrap">
            {tipoFiltros.map((f) => (
              <button
                key={f.value}
                onClick={() => setFiltroTipo(f.value)}
                className={`badge cursor-pointer transition-colors ${
                  filtroTipo === f.value
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {availableCities.length > 1 && (
          <div>
            <p className="text-[10px] font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Ciudad</p>
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setFiltroCiudad("todas")}
                className={`badge cursor-pointer transition-colors ${
                  filtroCiudad === "todas"
                    ? "bg-red-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Todas
              </button>
              {availableCities.map(city => (
                <button
                  key={city}
                  onClick={() => setFiltroCiudad(city)}
                  className={`badge cursor-pointer transition-colors ${
                    filtroCiudad === city
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card overflow-hidden p-0">
        <div className="p-3 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
            </span>
            <h2 className="font-bold text-gray-900 text-sm">Emergencias ({filteredEmergencias.length})</h2>
          </div>
        </div>
        {loadingEmergencias ? (
          <div className="p-4 text-center text-gray-500 text-xs">Cargando...</div>
        ) : filteredEmergencias.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-xs">No hay emergencias reportadas</div>
        ) : (
          <div className="p-2 sm:p-3 space-y-3">
            {sortedCities.map((ciudad) => {
              const items = cityGroups[ciudad];
              return (
                <div key={ciudad} className="mb-3">
                  <h3 className="text-sm font-bold text-gray-800 pb-1 mb-2 border-b-2" style={{ borderColor: "#CE1126" }}>
                    📍 {ciudad} ({items.length} emergencias)
                  </h3>
                  <motion.div
                    className="space-y-2"
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                  >
                    <AnimatePresence>
                      {items.map((e) => (
                        <motion.div
                          key={e.id}
                          variants={listItem}
                          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.4 }}
                          className={`card border-l-4 ${
                            closingIds.has(e.id) ? "opacity-50 pointer-events-none" : ""
                          } ${tipoBorderColor(e.tipo)} ${tipoBgGradient(e.tipo)}`}
                        >
                          <div className="flex gap-2">
                            {e.foto_url && (
                              <div className="shrink-0">
                                <img src={e.foto_url} alt="Foto emergencia" className="rounded-lg object-cover" style={{ maxHeight: "80px", maxWidth: "80px" }} />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1 mb-1">
                                <span className="badge bg-red-100 text-red-800">
                                  {e.tipo.replace(/_/g, " ")}
                                </span>
                                <span className={`badge font-medium ${estadoColor[e.estado] || "bg-gray-100"}`}>
                                  {estadoLabel[e.estado] || e.estado}
                                </span>
                                {(e.estado === "atendida" || e.estado === "cerrada") && (
                                  <span className="text-green-600 text-xs flex items-center gap-0.5" title="Verificada">
                                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-gray-900 mt-0.5 mb-0.5">{e.descripcion}</p>
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[10px] sm:text-xs text-gray-500">
                                <span>{e.nombre_contacto}</span>
                                <span>{e.telefono_contacto}</span>
                                {e.direccion && (
                                  <span className="flex items-center gap-0.5">
                                    <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                                    {e.direccion}
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-gray-400 mt-1">{timeAgo(e.created_at)}</p>
                            </div>
                            {e.estado !== "cerrada" && (
                              <button
                                onClick={() => handleEncontrada(e.id)}
                                className="shrink-0 self-start text-[10px] sm:text-xs bg-green-100 text-green-800 hover:bg-green-200 px-2 py-1 rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1"
                                title="Persona Encontrada"
                              >
                                <span className="hidden sm:inline">Encontrada</span>
                                <span className="sm:hidden">✓</span>
                              </button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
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

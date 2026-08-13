"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BanderaColombia from "@/components/BanderaColombia";
import { useOnlineStatus } from "@/hooks/useOfflineData";
import { matchEmergenciesToRescuers } from "@/lib/matching";
import { findNearestRescuers, dispatchToRescuer } from "@/lib/dispatch";

const colors = { yellow: "#F4C430", blue: "#003893", red: "#CE1126" };

const tipoIcons: Record<string, string> = {
  persona_atrapada: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
  herido: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
  desaparecido: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  incendio: "M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z",
  inundacion: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
  derrumbe: "M19 14l-7 7m0 0l-7-7m7 7V3",
  otro: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

const rescatistaTipoIcons: Record<string, string> = {
  bombero: "M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z",
  medico: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
  enfermero: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
  rescatista: "M12 14l9-5-9-5-9 5 9 5zm0 7l-9-5v3l9 5 9-5v-3l-9 5z",
  voluntario: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  otro: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days}d`;
}

function AnimatedCounter({ value }: { value: number }) {
  const prev = useRef(0);
  const [display, setDisplay] = useState(0);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      setDisplay(value);
      prev.current = value;
      mounted.current = true;
      return;
    }
    const start = prev.current;
    const end = value;
    const diff = end - start;
    const duration = 600;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
    prev.current = end;
  }, [value]);

  return <span>{display.toLocaleString()}</span>;
}

function StatCard({ label, value, accent, icon }: { label: string; value: number; accent: string; icon: string }) {
  return (
    <motion.div
      className="card flex items-center gap-3"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        className="flex items-center justify-center w-10 h-10 rounded-xl shrink-0"
        style={{ backgroundColor: `${accent}18` }}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ color: accent }}>
          <path d={icon} />
        </svg>
      </div>
      <div>
        <div className="text-[11px] text-gray-500 uppercase tracking-wider">{label}</div>
        <div className="text-xl sm:text-2xl font-bold" style={{ color: accent }}>
          <AnimatedCounter value={value} />
        </div>
      </div>
    </motion.div>
  );
}

export default function ComandoPage() {
  const online = useOnlineStatus();
  const [stats, setStats] = useState({ emergencias: 0, rescates: 0, muroPendientes: 0, alertasActivas: 0 });
  const [emergencias, setEmergencias] = useState<any[]>([]);
  const [muroCriticas, setMuroCriticas] = useState<any[]>([]);
  const [rescatistas, setRescatistas] = useState<any[]>([]);
  const [albergues, setAlbergues] = useState<any[]>([]);
  const [voluntarios, setVoluntarios] = useState<any[]>([]);
  const [solicitudes, setSolicitudes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [colombiaTime, setColombiaTime] = useState("");
  const [expandedSections, setExpandedSections] = useState({ e: true, m: true, r: true, v: true });
  const [assignOpenId, setAssignOpenId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [statsRes, emergRes, muroRes, rescRes, albRes, alertRes, volRes, solRes] = await Promise.all([
        fetch("/api/stats").then(r => r.json()),
        fetch("/api/emergencias?estado=pendiente").then(r => r.json()),
        fetch("/api/muro?prioridad=critica&estado=pendiente").then(r => r.json()),
        fetch("/api/rescatistas").then(r => r.json()),
        fetch("/api/albergues").then(r => r.json()),
        fetch("/api/alertas?activa=true").then(r => r.json()),
        fetch("/api/voluntarios").then(r => r.json()),
        fetch("/api/ayuda").then(r => r.json()),
      ]);
      const emergenciasPendientes = emergRes.data || [];
      const rescatistasData = rescRes.data || [];
      const matched = matchEmergenciesToRescuers(emergenciasPendientes, rescatistasData);
      setEmergencias(matched);
      setMuroCriticas(muroRes.data || []);
      setRescatistas(rescatistasData);
      setAlbergues(albRes.data || []);
      setVoluntarios(volRes.data || []);
      setSolicitudes(solRes.data || []);
      setStats({
        emergencias: statsRes.data?.total_emergencias || 0,
        rescates: statsRes.data?.emergencias_atendidas || 0,
        muroPendientes: statsRes.data?.urgencias_pendientes || 0,
        alertasActivas: statsRes.data?.alertas_activas || 0,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 60000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const colombia = new Date(now.toLocaleString("en-US", { timeZone: "America/Bogota" }));
      setColombiaTime(
        colombia.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
      );
    };
    updateTime();
    const t = setInterval(updateTime, 1000);
    return () => clearInterval(t);
  }, []);

  const handleMuroUpdate = async (id: string, estado: string) => {
    try {
      const res = await fetch("/api/muro", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado }),
      });
      if (res.ok) {
        setMuroCriticas(prev => prev.filter(m => m.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAsignarRescatista = async (emergencia: any, rescatista: any) => {
    dispatchToRescuer(emergencia, rescatista);
    setEmergencias((prev: any[]) => prev.map((e: any) => e.id === emergencia.id ? { ...e, estado: "en_proceso" } : e));
    setAssignOpenId(null);
  };

  const handleSolicitudUpdate = async (id: string, estado: string) => {
    try {
      const res = await fetch("/api/ayuda", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado }),
      });
      if (res.ok) {
        setSolicitudes(prev => prev.map(s => s.id === id ? { ...s, estado } : s));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleSection = (key: "e" | "m" | "r" | "v") => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-10 h-10 rounded-full border-3 border-transparent animate-spin"
            style={{ borderTopColor: colors.blue, borderRightColor: colors.red }}
          />
          <span className="text-sm text-gray-500">Cargando Panel de Comando...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {!online && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 mb-3">
            Sin conexion a internet. El panel requiere conexion para datos en tiempo real.
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BanderaColombia className="w-8 h-5 rounded-sm shadow-sm" />
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: colors.blue }}>
                Panel de Comando Unificado
              </h1>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <span>Coordinacion de rescates y recursos</span>
              <span className="flex items-center gap-1 text-xs">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {colombiaTime} COT
              </span>
            </div>
          </div>
          <motion.button
            onClick={fetchAll}
            className="btn text-white shadow-md text-sm flex items-center gap-2"
            style={{ backgroundColor: colors.blue }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refrescar Datos
          </motion.button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          <StatCard label="Emergencias Total" value={stats.emergencias} accent={colors.red} icon="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          <StatCard label="Rescates Activos" value={stats.rescates} accent={colors.blue} icon="M12 14l9-5-9-5-9 5 9 5zm0 7l-9-5v3l9 5 9-5v-3l-9 5z" />
          <StatCard label="Muro Pendientes" value={stats.muroPendientes} accent={colors.yellow} icon="M12 2l10 7-10 7-10-7 10-7zM12 18.5l7-4.9v7.4H5v-7.4l7 4.9z" />
          <StatCard label="Alertas Activas" value={stats.alertasActivas} accent={colors.red} icon="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-4">

          {/* Columna 1: Emergencias Activas */}
          <div className="card overflow-hidden p-0">
            <button
              className="w-full px-4 py-3 flex items-center justify-between lg:cursor-default"
              onClick={() => toggleSection("e")}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: colors.red }} />
                <h2 className="text-sm font-bold" style={{ color: colors.red }}>Emergencias Activas</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-red-50 text-red-700 text-xs">{emergencias.length}</span>
                <svg className={`w-4 h-4 text-gray-400 lg:hidden transition-transform ${expandedSections.e ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 9l-7 7-7-7" /></svg>
              </div>
            </button>
            <AnimatePresence>
              {expandedSections.e && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                    {emergencias.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-gray-400">Sin emergencias pendientes</div>
                    ) : (
                      emergencias.map((e) => (
                        <div key={e.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ color: colors.red }}>
                                <path d={tipoIcons[e.tipo] || tipoIcons.otro} />
                              </svg>
                              <span className="text-xs font-semibold capitalize" style={{ color: colors.red }}>
                                {e.tipo.replace(/_/g, " ")}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-400 whitespace-nowrap">{timeAgo(e.created_at)}</span>
                          </div>
                          <p className="text-xs text-gray-700 mb-1 line-clamp-2">{e.descripcion}</p>
                          <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-2">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            {e.direccion || e.ciudad || "N/A"}
                          </div>
                          {e.rescatistas_cercanos?.length > 0 && (
                            <div className="text-[10px] text-gray-400 mb-1.5">
                              Rescatistas cerca: {e.rescatistas_cercanos.map((r: any) => `${r.nombre} (${r.distancia_km}km)`).join(" | ")}
                            </div>
                          )}
                          <div className="relative">
                            <button
                              onClick={() => setAssignOpenId(assignOpenId === e.id ? null : e.id)}
                              className="text-[11px] font-semibold px-3 py-1 rounded-lg transition-colors"
                              style={{ color: colors.blue, backgroundColor: `${colors.blue}10` }}
                            >
                              {e.estado === "en_proceso" ? "En proceso" : "Asignar"}
                            </button>
                            {assignOpenId === e.id && (
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-52 max-h-48 overflow-y-auto py-1"
                              >
                                {rescatistas.length === 0 ? (
                                  <div className="px-3 py-2 text-xs text-gray-400">Sin rescatistas disponibles</div>
                                ) : (
                                  rescatistas.map((r: any) => (
                                    <button
                                      key={r.id}
                                      onClick={() => handleAsignarRescatista(e, r)}
                                      className="w-full text-left px-3 py-2 text-xs hover:bg-blue-50 transition-colors flex items-center gap-2"
                                    >
                                      <svg className="w-3.5 h-3.5 shrink-0 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path d={rescatistaTipoIcons[r.tipo] || rescatistaTipoIcons.otro} />
                                      </svg>
                                      <span>{r.nombre}</span>
                                      <span className="text-[10px] text-gray-400 ml-auto capitalize">{r.tipo}</span>
                                    </button>
                                  ))
                                )}
                              </motion.div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Columna 2: Muro de Supervivencia */}
          <div className="card overflow-hidden p-0">
            <button
              className="w-full px-4 py-3 flex items-center justify-between lg:cursor-default"
              onClick={() => toggleSection("m")}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: colors.yellow }} />
                <h2 className="text-sm font-bold" style={{ color: colors.yellow }}>Muro de Supervivencia</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-yellow-50 text-yellow-800 text-xs">{muroCriticas.length} criticas</span>
                <svg className={`w-4 h-4 text-gray-400 lg:hidden transition-transform ${expandedSections.m ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 9l-7 7-7-7" /></svg>
              </div>
            </button>
            <AnimatePresence>
              {expandedSections.m && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                    {muroCriticas.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-gray-400">Sin mensajes criticos pendientes</div>
                    ) : (
                      muroCriticas.map((muro) => (
                        <div key={muro.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div>
                              <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                                {muro.prioridad?.toUpperCase()}
                              </span>
                              <span className="text-[10px] text-gray-400 ml-1.5">{muro.tipo}</span>
                            </div>
                            <span className="text-[10px] text-gray-400 whitespace-nowrap">{timeAgo(muro.created_at)}</span>
                          </div>
                          {muro.mensaje && (
                            <p className="text-xs text-gray-700 mb-1.5 line-clamp-2">{muro.mensaje}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-400 mb-2">
                            {muro.ciudad && (
                              <span className="flex items-center gap-0.5">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                {muro.ciudad}
                              </span>
                            )}
                            {muro.personas_count > 0 && (
                              <span className="flex items-center gap-0.5">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                {muro.personas_count}
                              </span>
                            )}
                            {muro.heridos_count > 0 && (
                              <span className="text-red-500">{muro.heridos_count} heridos</span>
                            )}
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleMuroUpdate(muro.id, "en_proceso")}
                              className="text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-colors"
                              style={{ color: colors.blue, backgroundColor: `${colors.blue}10` }}
                            >
                              Marcar en Proceso
                            </button>
                            <button
                              onClick={() => handleMuroUpdate(muro.id, "resuelto")}
                              className="text-[10px] font-semibold px-2.5 py-1 rounded-lg text-green-700 bg-green-50 transition-colors"
                            >
                              Resolver
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Columna 3: Recursos Disponibles */}
          <div className="card overflow-hidden p-0">
            <button
              className="w-full px-4 py-3 flex items-center justify-between lg:cursor-default"
              onClick={() => toggleSection("r")}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.blue }} />
                <h2 className="text-sm font-bold" style={{ color: colors.blue }}>Recursos Disponibles</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-blue-50 text-blue-700 text-xs">{rescatistas.length + albergues.length}</span>
                <svg className={`w-4 h-4 text-gray-400 lg:hidden transition-transform ${expandedSections.r ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 9l-7 7-7-7" /></svg>
              </div>
            </button>
            <AnimatePresence>
              {expandedSections.r && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                    {rescatistas.length === 0 && albergues.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-gray-400">Sin recursos registrados</div>
                    ) : (
                      <>
                        {rescatistas.length > 0 && (
                          <div className="px-4 py-2">
                            <div className="text-[10px] font-semibold text-gray-500 uppercase mb-2">Rescatistas ({rescatistas.length})</div>
                            {rescatistas.map((r: any) => (
                              <div key={r.id} className="flex items-center gap-2 py-1.5">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${colors.blue}10` }}>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: colors.blue }}>
                                    <path d={rescatistaTipoIcons[r.tipo] || rescatistaTipoIcons.otro} />
                                  </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-semibold text-gray-800 truncate">{r.nombre}</div>
                                  <div className="text-[10px] text-gray-400 capitalize">{r.tipo} {r.disponibilidad && `/ ${r.disponibilidad}`}</div>
                                </div>
                                <span className={`badge text-[10px] ${r.estado === "activo" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                  {r.estado}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {albergues.length > 0 && (
                          <div className="px-4 py-2">
                            <div className="text-[10px] font-semibold text-gray-500 uppercase mb-2">Albergues ({albergues.length})</div>
                            {albergues.map((a: any) => (
                              <div key={a.id} className="flex items-center gap-2 py-1.5">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${colors.blue}10` }}>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: colors.blue }}>
                                    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                  </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-semibold text-gray-800 truncate">{a.direccion || a.ciudad}</div>
                                  <div className="text-[10px] text-gray-400">
                                    Cap: {a.capacidad || "N/A"}
                                    <span className="mx-1">|</span>
                                    {a.estado === "abierto" ? (
                                      <span className="text-green-600">Abierto</span>
                                    ) : (
                                      <span className="text-red-500">{a.estado}</span>
                                    )}
                                  </div>
                                </div>
                                <span className={`badge text-[10px] ${a.estado === "abierto" ? "bg-green-50 text-green-700" : a.estado === "lleno" ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-500"}`}>
                                  {a.estado}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Columna 4: Voluntarios y Ayudas */}
          <div className="card overflow-hidden p-0">
            <button
              className="w-full px-4 py-3 flex items-center justify-between lg:cursor-default"
              onClick={() => toggleSection("v")}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.yellow }} />
                <h2 className="text-sm font-bold text-gray-800">Voluntarios y Ayudas</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="badge bg-gray-100 text-gray-600 text-xs">{voluntarios.length + solicitudes.length}</span>
                <svg className={`w-4 h-4 text-gray-400 lg:hidden transition-transform ${expandedSections.v ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 9l-7 7-7-7" /></svg>
              </div>
            </button>
            <AnimatePresence>
              {expandedSections.v && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                    {voluntarios.length === 0 && solicitudes.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-gray-400">Sin registros aún</div>
                    ) : (
                      <>
                        {voluntarios.length > 0 && (
                          <div className="px-4 py-2">
                            <div className="text-[10px] font-semibold text-gray-500 uppercase mb-2">Voluntarios registrados ({voluntarios.length})</div>
                            {voluntarios.map((v: any) => (
                              <div key={v.id} className="flex items-center gap-2 py-1.5">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${colors.yellow}15` }}>
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: colors.yellow }}>
                                    <path d={rescatistaTipoIcons.voluntario} />
                                  </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-semibold text-gray-800 truncate">{v.nombre}</div>
                                  <div className="text-[10px] text-gray-400 capitalize">{v.tipo.replace(/_/g, " ")} {v.ciudad && `· ${v.ciudad}`}</div>
                                </div>
                                <span className="text-[10px] text-gray-500 whitespace-nowrap">{v.telefono}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {solicitudes.length > 0 && (
                          <div className="px-4 py-2">
                            <div className="text-[10px] font-semibold text-gray-500 uppercase mb-2">Solicitudes de ayuda ({solicitudes.length})</div>
                            {solicitudes.map((s: any) => (
                              <div key={s.id} className="py-1.5">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${colors.red}10` }}>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: colors.red }}>
                                      <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-xs font-semibold text-gray-800 truncate">{s.nombre}</div>
                                    <div className="text-[10px] text-gray-400 capitalize">{s.tipo.replace(/_/g, " ")} {s.ciudad && `· ${s.ciudad}`}</div>
                                  </div>
                                  <span className={`badge text-[10px] ${s.estado === "resuelto" ? "bg-green-50 text-green-700" : s.estado === "en_proceso" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
                                    {s.estado}
                                  </span>
                                </div>
                                {s.estado === "pendiente" && (
                                  <div className="flex gap-1.5 mt-1.5 ml-9">
                                    <button
                                      onClick={() => handleSolicitudUpdate(s.id, "en_proceso")}
                                      className="text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-colors"
                                      style={{ color: colors.blue, backgroundColor: `${colors.blue}10` }}
                                    >
                                      En Proceso
                                    </button>
                                    <button
                                      onClick={() => handleSolicitudUpdate(s.id, "resuelto")}
                                      className="text-[10px] font-semibold px-2.5 py-1 rounded-lg text-green-700 bg-green-50 transition-colors"
                                    >
                                      Resolver
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        <div className="text-center text-[10px] text-gray-400 pt-2">
          Panel de Comando Unificado &middot; Colombia Responde &middot; helpcolombia.site &middot; Auto-refresca cada 60s
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

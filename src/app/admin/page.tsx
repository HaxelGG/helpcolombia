"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BanderaColombia from "@/components/BanderaColombia";
import DamageCharts from "@/components/DamageCharts";
import { useOnlineStatus } from "@/hooks/useOfflineData";

interface Stats {
  total_emergencias: number;
  emergencias_pendientes: number;
  emergencias_atendidas: number;
  total_rescatistas: number;
  total_centros: number;
  total_albergues: number;
  albergues_abiertos: number;
  albergues_llenos: number;
  total_urgencias: number;
  urgencias_pendientes: number;
  alertas_activas: number;
}

interface Emergencia {
  id: string;
  tipo: string;
  descripcion: string;
  direccion: string | null;
  estado: string;
  created_at: string;
}

interface Urgencia {
  id: string;
  tipo: string;
  descripcion: string;
  ciudad: string | null;
  estado: string;
  prioridad: string;
  created_at: string;
}

const colors = { yellow: "#F4C430", blue: "#003893", red: "#CE1126" };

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

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <motion.div
      className="card flex flex-col"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-2xl sm:text-3xl font-bold" style={{ color: accent }}>
        <AnimatedCounter value={value} />
      </div>
    </motion.div>
  );
}

function StatusBadge({ text }: { text: string }) {
  const map: Record<string, string> = {
    pendiente: "bg-yellow-100 text-yellow-800",
    en_proceso: "bg-blue-100 text-blue-800",
    atendida: "bg-green-100 text-green-800",
    cerrada: "bg-gray-100 text-gray-600",
  };
  return (
    <span className={`badge font-semibold ${map[text] || "bg-gray-100 text-gray-600"}`}>
      {text.replace(/_/g, " ")}
    </span>
  );
}

function PriorityBadge({ text }: { text: string }) {
  const map: Record<string, string> = {
    critica: "bg-red-100 text-red-800",
    alta: "bg-orange-100 text-orange-800",
    media: "bg-blue-100 text-blue-800",
    baja: "bg-green-100 text-green-800",
  };
  return (
    <span className={`badge font-semibold ${map[text] || "bg-gray-100 text-gray-600"}`}>
      {text}
    </span>
  );
}

function extractCity(direccion: string | null): string {
  if (!direccion) return "N/A";
  const parts = direccion.split(",");
  return parts.pop()?.trim() || "N/A";
}

export default function AdminPage() {
  const online = useOnlineStatus();
  const [stats, setStats] = useState<Stats | null>(null);
  const [emergencias, setEmergencias] = useState<Emergencia[]>([]);
  const [urgencias, setUrgencias] = useState<Urgencia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, emergRes, urgRes] = await Promise.all([
          fetch("/api/stats").then(r => r.json()),
          fetch("/api/emergencias").then(r => r.json()),
          fetch("/api/urgencias").then(r => r.json()),
        ]);
        setStats(statsRes.data);
        setEmergencias(emergRes.data || []);
        setUrgencias(urgRes.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleExport = () => {
    window.open("/api/export", "_blank");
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
          <span className="text-sm text-gray-500">Cargando panel de control...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        className="space-y-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {!online && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 mb-3">
            Sin conexión a internet. El panel requiere conexión para datos en tiempo real. Los datos básicos están disponibles en las demás secciones.
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BanderaColombia className="w-7 h-5 rounded-sm shadow-sm" />
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: colors.blue }}>
                Panel de Control - Colombia Responde
              </h1>
            </div>
            <p className="text-sm text-gray-500">
              Métricas en tiempo real para autoridades y organismos de socorro
            </p>
          </div>
          <motion.button
            onClick={handleExport}
            className="btn text-white shadow-md text-sm"
            style={{ backgroundColor: colors.red }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
            Exportar Reporte
          </motion.button>
        </div>

        <div className="flex gap-2 flex-wrap">
          <a href="/api/export-csv?tabla=emergencias" className="btn btn-secondary text-xs">📄 Emergencias CSV</a>
          <a href="/api/export-csv?tabla=urgencias" className="btn btn-secondary text-xs">📄 Urgencias CSV</a>
          <a href="/api/export-csv?tabla=desaparecidos" className="btn btn-secondary text-xs">📄 Desaparecidos CSV</a>
          <a href="/api/export-csv?tabla=sondeo" className="btn btn-secondary text-xs">📄 Sondeo CSV</a>
          <a href="/api/export-csv?tabla=centros" className="btn btn-secondary text-xs">📄 Centros CSV</a>
          <a href="/api/export-csv?tabla=voluntarios" className="btn btn-secondary text-xs">📄 Voluntarios CSV</a>
          <a href="/api/export-csv?tabla=ayudas" className="btn btn-secondary text-xs">📄 Ayudas CSV</a>
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            <StatCard label="Emergencias" value={stats.total_emergencias} accent={colors.red} />
            <StatCard label="Rescatistas" value={stats.total_rescatistas} accent={colors.blue} />
            <StatCard label="Centros Acopio" value={stats.total_centros} accent={colors.yellow} />
            <StatCard label="Albergues" value={stats.total_albergues} accent={colors.blue} />
            <StatCard label="Urgencias" value={stats.total_urgencias} accent={colors.red} />
            <StatCard label="Alertas Activas" value={stats.alertas_activas} accent={colors.red} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DamageCharts />

          <motion.div
            className="card overflow-hidden p-0"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold" style={{ color: colors.blue }}>Emergencias Recientes</h2>
              <span className="badge bg-gray-100 text-gray-400">{emergencias.length} registros</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Ciudad</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Tipo</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Descripción</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {emergencias.slice(0, 20).map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{extractCity(e.direccion)}</td>
                      <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap capitalize">{e.tipo.replace(/_/g, " ")}</td>
                      <td className="px-3 py-2.5 text-gray-700 max-w-[200px] truncate">{e.descripcion}</td>
                      <td className="px-3 py-2.5"><StatusBadge text={e.estado} /></td>
                    </tr>
                  ))}
                  {emergencias.length === 0 && (
                    <tr><td colSpan={4} className="px-3 py-8 text-center text-gray-400">Sin emergencias registradas</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div
            className="card overflow-hidden p-0"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold" style={{ color: colors.blue }}>Urgencias</h2>
              <span className="badge bg-gray-100 text-gray-400">{urgencias.length} registros</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Ciudad</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Tipo</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Descripción</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Prioridad</th>
                    <th className="px-3 py-2.5 font-semibold text-gray-600">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {urgencias.slice(0, 20).map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{u.ciudad || "N/A"}</td>
                      <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap capitalize">{u.tipo.replace(/_/g, " ")}</td>
                      <td className="px-3 py-2.5 text-gray-700 max-w-[200px] truncate">{u.descripcion}</td>
                      <td className="px-3 py-2.5"><PriorityBadge text={u.prioridad} /></td>
                      <td className="px-3 py-2.5"><StatusBadge text={u.estado} /></td>
                    </tr>
                  ))}
                  {urgencias.length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-8 text-center text-gray-400">Sin urgencias registradas</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        <div className="text-center text-[10px] text-gray-400 pt-2">
          Panel de Control &middot; Colombia Responde &middot; helpcolombia.site
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

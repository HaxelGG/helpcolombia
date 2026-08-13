"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { Emergencia } from "@/types";
import BanderaColombia from "@/components/BanderaColombia";
import CifrasOficiales from "@/components/CifrasOficiales";
import { EMERGENCY_DATA } from "@/data/emergency-data";

const EMBEDDED_STATS = {
  emergencias_pendientes: 18,
  total_rescatistas: 25,
  total_centros: 28,
  total_urgencias: 26,
  alertas_activas: 9,
  total_albergues: 11,
};

const COLORS = {
  yellow: "#F4C430",
  blue: "#003893",
  red: "#CE1126",
};

const secciones = [
  { href: "/muro", icon: "🆘", label: "Muro Supervivencia", color: "#CE1126", desc: "Emergencia offline" },
  { href: "/alertas", icon: "🚨", label: "Alertas", color: "#CE1126", desc: "Sismos y volcanes" },
  { href: "/urgencias", icon: "❤️", label: "Urgencias", color: "#ea580c", desc: "Personas en peligro" },
  { href: "/sos", icon: "📢", label: "Reportar SOS", color: "#dc2626", desc: "Nueva emergencia" },
  { href: "/comando", icon: "🎯", label: "Comando", color: "#1e293b", desc: "Panel de control" },
  { href: "/reunificacion", icon: "🔎", label: "Reunificación", color: "#0d9488", desc: "Buscar personas" },
  { href: "/desaparecidos", icon: "🔴", label: "Desaparecidos", color: "#be123c", desc: "Reportar personas" },
  { href: "/sondeo", icon: "📊", label: "Sondeo Daños", color: "#b45309", desc: "Pérdidas materiales" },
  { href: "/rescatistas", icon: "🦺", label: "Rescatistas", color: "#059669", desc: "Equipos de rescate" },
  { href: "/centros-acopio", icon: "📦", label: "Centros Acopio", color: "#003893", desc: "Donaciones" },
  { href: "/albergues", icon: "🏠", label: "Albergues", color: "#7c3aed", desc: "Refugios temporales" },
  { href: "/emergencia", icon: "📞", label: "Emergencia", color: "#0891b2", desc: "Números por ciudad" },
  { href: "/ciudades", icon: "📍", label: "Ciudades", color: "#F4C430", desc: "Info por ciudad" },
  { href: "/voluntarios", icon: "🤝", label: "Voluntarios", color: "#2563eb", desc: "Quiero ayudar" },
  { href: "/ayuda", icon: "🆘", label: "Necesito Ayuda", color: "#b91c1c", desc: "Solicitar auxilio" },
  { href: "/chat", icon: "💬", label: "Comunidad", color: "#0ea5e9", desc: "Chat y zonas" },
  { href: "/noticias", icon: "📰", label: "Noticias", color: "#4b5563", desc: "Feed en vivo" },
  { href: "/mapa", icon: "🗺️", label: "Mapa", color: "#1e40af", desc: "Vista geográfica" },
];

const statDefs = [
  { key: "emergencias_pendientes", label: "Emergencias Pendientes", icon: "🚨", color: COLORS.red },
  { key: "total_rescatistas", label: "Rescatistas Activos", icon: "🦺", color: "#059669" },
  { key: "total_centros", label: "Centros de Acopio", icon: "📦", color: COLORS.blue },
  { key: "total_urgencias", label: "Urgencias", icon: "🆘", color: "#ea580c" },
  { key: "alertas_activas", label: "Alertas Activas", icon: "⚠️", color: COLORS.yellow },
  { key: "total_albergues", label: "Albergues", icon: "🏠", color: "#7c3aed" },
];

function AnimatedCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const nodeRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(nodeRef, { once: true, margin: "-80px" });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, inView]);

  return <span ref={nodeRef}>{count.toLocaleString("es-CO")}</span>;
}

const containerStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const fadeUpItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

const cardHover = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.05, y: -3, transition: { type: "spring" as const, stiffness: 400, damping: 18 } },
};

export default function HomePage() {
  const [emergencias, setEmergencias] = useState<Emergencia[]>(EMERGENCY_DATA.emergencias.slice(0, 3));
  const [stats, setStats] = useState<Record<string, number>>(EMBEDDED_STATS);
  const [statsReady, setStatsReady] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/emergencias?estado=pendiente")
        .then((r) => r.json())
        .then((json) => { if (json.data?.length) setEmergencias((json.data || []).slice(0, 3)); })
        .catch(() => {});

      fetch("/api/stats", { cache: "no-store" })
        .then((r) => r.json())
        .then((json) => { if (json.data) { setStats(json.data); setStatsReady(true); setLastUpdate(new Date()); } })
        .catch(() => { setStatsReady(true); });
    };

    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          const banner = document.getElementById("city-banner");
          if (banner) {
            banner.innerHTML = `📍 Detectamos que estás cerca de una zona afectada. <a href="/ciudades" class="underline font-bold">Ver información de tu ciudad →</a>`;
            banner.classList.remove("hidden");
          }
        },
        () => {},
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  }, []);

  const tipoLabel: Record<string, string> = {
    persona_atrapada: "Persona Atrapada",
    herido: "Herido",
    desaparecido: "Desaparecido",
    incendio: "Incendio",
    inundacion: "Inundación",
    derrumbe: "Derrrumbe",
    otro: "Otro",
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-6">
      <motion.section
        initial="hidden"
        animate="show"
        variants={containerStagger}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl text-white"
        style={{
          background: `linear-gradient(135deg, ${COLORS.red} 0%, #d62828 25%, ${COLORS.yellow} 75%, #e6a800 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 10% 50%, white 1px, transparent 1px), radial-gradient(circle at 30% 70%, white 1px, transparent 1px), radial-gradient(circle at 70% 30%, white 1px, transparent 1px), radial-gradient(circle at 90% 60%, white 1px, transparent 1px)`,
            backgroundSize: "120px 120px, 180px 180px, 140px 140px, 100px 100px",
          }}
        />

        <div className="relative px-4 py-6 sm:py-10">
          <motion.div variants={fadeUpItem} className="flex justify-center mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white font-bold text-[11px] sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-lg">
              <span className="w-2 h-2 rounded-full bg-red-300 animate-pulse" />
              LÍNEA DE EMERGENCIA NACIONAL: 123
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUpItem}
            className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-center mb-1 sm:mb-2 tracking-tight flex items-center justify-center gap-2 sm:gap-3"
          >
            <BanderaColombia className="w-6 h-4 sm:w-10 sm:h-7 md:w-14 md:h-9 rounded-sm shadow-lg" />
            <span>Colombia Responde</span>
          </motion.h1>

          <motion.p
            variants={fadeUpItem}
            className="text-center text-white/90 text-[11px] sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed"
          >
            Plataforma unificada de respuesta post-terremoto. Comunicamos rescatistas,
            centros de acopio, emergencias, albergues y refugios temporales.
          </motion.p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-5 sm:h-8 bg-white rounded-t-[50%] translate-y-1/2" />
      </motion.section>

      <div id="city-banner" className="hidden bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-800 font-medium" />

      {/* CIFRAS OFICIALES DEL GOBIERNO */}
      <CifrasOficiales />

      <section>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="font-bold text-center mb-3 sm:mb-4 text-lg sm:text-xl"
          style={{ color: COLORS.blue }}
        >
          ¿Qué necesitas?
        </motion.h2>

        <motion.div
          variants={containerStagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3"
        >
          {secciones.map((s) => (
            <motion.div key={s.href} variants={fadeUpItem}>
              <motion.div
                variants={cardHover}
                initial="rest"
                whileHover="hover"
                whileTap={{ scale: 0.97 }}
                className="h-full"
              >
                <Link
                  href={s.href}
                  className="card animate-in flex flex-col items-center justify-center gap-1 min-h-[90px] sm:min-h-[100px] h-full border-l-[3px] no-underline"
                  style={{ borderLeftColor: s.color }}
                >
                  <span
                    className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full text-base sm:text-lg"
                    style={{ backgroundColor: `${s.color}15`, color: s.color }}
                  >
                    {s.icon}
                  </span>
                  <span className="font-bold text-[11px] sm:text-xs text-gray-800 text-center leading-tight">
                    {s.label}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-gray-400 text-center leading-tight">
                    {s.desc}
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="font-bold text-center mb-3 sm:mb-4 text-lg sm:text-xl"
          style={{ color: COLORS.blue }}
        >
          Estadísticas en Tiempo Real
          {lastUpdate && (
            <span className="block text-[10px] font-normal text-gray-400 mt-0.5">
              Actualizado: {lastUpdate.toLocaleTimeString("es-CO")} · se refresca cada 30s
            </span>
          )}
        </motion.h2>

        {!statsReady ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            {statDefs.map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-20 sm:h-24" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={containerStagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3"
          >
            {statDefs.map((s) => (
              <motion.div
                key={s.key}
                variants={fadeUpItem}
                className="card"
              >
                <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                  <span
                    className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-base sm:text-lg"
                    style={{ backgroundColor: `${s.color}15` }}
                  >
                    {s.icon}
                  </span>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold" style={{ color: s.color }}>
                      <AnimatedCounter target={stats[s.key] ?? 0} />
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500 font-medium leading-tight">{s.label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="font-bold text-center mb-3 sm:mb-4 text-lg sm:text-xl"
          style={{ color: COLORS.blue }}
        >
          Emergencias Recientes
        </motion.h2>

        {emergencias.length === 0 && !statsReady ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-gray-100 rounded-xl h-32" />
            ))}
          </div>
        ) : emergencias.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-green-50 border border-green-200 rounded-xl p-6 text-center max-w-lg mx-auto"
          >
            <div className="text-3xl mb-2">✅</div>
            <p className="text-green-800 font-semibold">No hay emergencias pendientes</p>
            <p className="text-green-600 text-xs mt-1">Todo está bajo control en este momento.</p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerStagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            {emergencias.map((e) => (
              <motion.div
                key={e.id}
                variants={fadeUpItem}
                whileHover={{ y: -2, boxShadow: "0 8px 16px rgba(206,17,38,0.1)" }}
                className="card"
              >
                <div className="flex items-start justify-between mb-2">
                  <span
                    className="inline-block text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: COLORS.red }}
                  >
                    {tipoLabel[e.tipo] ?? e.tipo.replace(/_/g, " ")}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(e.created_at).toLocaleDateString("es-CO")}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 line-clamp-2 mb-2">{e.descripcion}</p>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-gray-500">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.yellow }} />
                  {e.nombre_contacto} — {e.telefono_contacto}
                </div>
                <span
                  className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${COLORS.yellow}20`, color: "#92400e" }}
                >
                  {e.estado.replace(/_/g, " ")}
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-4"
        >
          <Link
            href="/sos"
            className="inline-flex items-center gap-1.5 font-semibold text-xs sm:text-sm no-underline transition-colors hover:opacity-80"
            style={{ color: COLORS.red }}
          >
            Ver todas las emergencias
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" as const }}
            >
              →
            </motion.span>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}

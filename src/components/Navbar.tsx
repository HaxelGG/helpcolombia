"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import BanderaColombia from "@/components/BanderaColombia";

const navItems = [
  { href: "/admin", label: "Panel" },
  { href: "/", label: "Inicio" },
  { href: "/alertas", label: "Alertas" },
  { href: "/urgencias", label: "Urgencias" },
  { href: "/muro", label: "Muro" },
  { href: "/sos", label: "SOS" },
  { href: "/rescatistas", label: "Rescatistas" },
  { href: "/centros-acopio", label: "Acopio" },
  { href: "/ciudades", label: "Ciudades" },
  { href: "/albergues", label: "Albergues" },
  { href: "/emergencia", label: "Emergencia" },
  { href: "/reunificacion", label: "Reunificación" },
  { href: "/desaparecidos", label: "Desaparecidos" },
  { href: "/sondeo", label: "Sondeo" },
  { href: "/voluntarios", label: "Voluntarios" },
  { href: "/ayuda", label: "Ayuda" },
  { href: "/chat", label: "Comunidad" },
  { href: "/noticias", label: "Noticias" },
  { href: "/comando", label: "Comando" },
  { href: "/mapa", label: "Mapa" },
];

const navIcons: Record<string, string> = {
  Inicio: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  Muro: "M12 2l10 7-10 7-10-7 10-7zM12 18.5l7-4.9v7.4H5v-7.4l7 4.9z",
  Alertas: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9",
  Urgencias: "M13 10V3L4 14h7v7l9-11h-7z",
  SOS: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z",
  Rescatistas: "M12 14l9-5-9-5-9 5 9 5zm0 7l-9-5v3l9 5 9-5v-3l-9 5z",
  Acopio: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
  Ciudades: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  Albergues: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  Emergencia: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
  Voluntarios: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  Ayuda: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
  Comunidad: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",
  Noticias: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
  Comando: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  Mapa: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7",
  Panel: "M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm6 14h4m-2-4v-4m0 0V9m0 3h-3m3 0h3",
  Reunificacion: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  Desaparecidos: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  Sondeo: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
};

const colors = { yellow: "#F4C430", blue: "#003893", red: "#CE1126" };

const overlayV = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.25 } } };

const staggerV = {
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const mobileItemV = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
  exit: { opacity: 0, y: 40, transition: { duration: 0.2 } },
};

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-200/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-between h-13 sm:h-14">

            <Link href="/" onClick={close} className="flex items-center gap-2 sm:gap-2.5 no-underline shrink-0">
              <BanderaColombia className="w-7 h-4.5 sm:w-8 sm:h-5 rounded shadow-sm" />
              <span
                className="font-bold text-base sm:text-lg tracking-tight"
                style={{ color: colors.blue }}
              >
                Colombia{" "}
                <span className="hidden sm:inline" style={{ color: colors.red }}>
                  Responde
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-1">
              <div className="hidden lg:flex items-center gap-0.5">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  const isPanel = item.href === "/admin";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold no-underline transition-all duration-200 hover:scale-105 ${isPanel ? "opacity-0 lg:opacity-100" : ""}`}
                      style={{
                        color: active ? colors.red : "#4b5563",
                        backgroundColor: active ? "#FEF9E7" : "transparent",
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.color = colors.blue;
                          e.currentTarget.style.backgroundColor = "#F0F7FF";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.color = "#4b5563";
                          e.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d={navIcons[item.label]} />
                      </svg>
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="navDot"
                          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                          style={{ backgroundColor: colors.red }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg active:bg-gray-100 transition-colors"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              <div className="flex flex-col gap-1">
                <motion.span
                  className="block w-5 h-0.5 rounded-full"
                  style={{ backgroundColor: colors.blue }}
                  animate={open ? { rotate: 45, y: 4.5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.2 }}
                />
                <motion.span
                  className="block w-5 h-0.5 rounded-full"
                  style={{ backgroundColor: colors.blue }}
                  animate={open ? { opacity: 0 } : { opacity: 1 }}
                  transition={{ duration: 0.15 }}
                />
                <motion.span
                  className="block w-5 h-0.5 rounded-full"
                  style={{ backgroundColor: colors.blue }}
                  animate={open ? { rotate: -45, y: -4.5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            key="o"
            className="fixed inset-0 z-40 lg:hidden bg-black/50"
            variants={overlayV}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={close}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="m"
            className="fixed inset-0 z-40 lg:hidden flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.nav
              className="flex-1 overflow-y-auto px-5 pt-24 pb-8 flex flex-col justify-start"
              style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FFF8E7 40%, #FEF0D5 100%)" }}
              variants={staggerV}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <motion.div key={item.href} variants={mobileItemV}>
                    <Link
                      href={item.href}
                      onClick={close}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-xl no-underline transition-all duration-150 active:scale-[0.97]"
                      style={{
                        color: active ? colors.red : "#374151",
                        backgroundColor: active ? `${colors.yellow}1A` : "transparent",
                      }}
                    >
                      <svg
                        className="w-5 h-5 shrink-0"
                        fill={active ? colors.red : "none"}
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={active ? 2.5 : 1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d={navIcons[item.label]} />
                      </svg>
                      <span className="text-base font-semibold">{item.label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.nav>

            <div className="h-1 shrink-0" style={{ background: `linear-gradient(90deg, ${colors.yellow}, ${colors.blue}, ${colors.red})` }} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";

const CIUDADES_PRIORITARIAS = [
  {
    nombre: "Pereira", depto: "Risaralda", afectacion: "40+ muertos - La más golpeada",
    color: "#CE1126",
    centros: ["Coliseo Mayor (Cr 14 #15-80)", "Cruz Roja Seccional (Cr 7 #17-63)", "CC Victoria (Cr 8 #19-53)", "Iglesia Catedral (Parque Bolívar)", "UTP (Cr 27 #10-02)"],
    albergues: ["Coliseo Mayor Pereira - Capacidad: 500 personas"],
    numeros: ["Bomberos: (606) 333 5511", "Policía: (606) 321 6000", "Alcaldía: (606) 324 8484", "Cruz Roja: (606) 333 2211", "Defensa Civil: (606) 329 4444"],
    alertas: "CIUDAD MÁS AFECTADA. 40 víctimas. Edificios colapsados. Réplicas continúan.",
    servicios_especiales: [
      { icono: "⚰️", titulo: "Servicio Funerario", descripcion: "Si alguien de los tuyos falleció y no tienes servicio funerario", contacto: "3135775451", tipo: "whatsapp" },
      { icono: "🩸", titulo: "Banco de Sangre / Insumos Médicos", descripcion: "Si tienes insumos médicos o puedes donar sangre", contacto: "3182917268", tipo: "whatsapp" },
      { icono: "🏗️", titulo: "Evaluación de Riesgo (Arquitectura e Ingeniería)", descripcion: "Reunión diaria 7:00 AM en Bomberos - Carrera 6 con Calle 34. Identificación de viviendas en riesgo de colapso.", contacto: "Bomberos Pereira (606) 333 5511", tipo: "info" },
      { icono: "⚖️", titulo: "Asesoría Legal para Seguros", descripcion: "Grupo de abogados prestando servicio gratuito para reclamar seguros de vivienda afectada.", contacto: "Ver formulario de voluntariado legal", tipo: "info" },
      { icono: "📦", titulo: "Bodega de Almacenamiento", descripcion: "Si necesitas guardar tus pertenencias", contacto: "@expofuturopereira (Instagram)", tipo: "info" },
      { icono: "🐾", titulo: "Refugio para Mascotas", descripcion: "Refugio temporal para tus mascotas", contacto: "@refugiohuellasdeamor (Instagram)", tipo: "info" },
    ],
  },
  {
    nombre: "Cali", depto: "Valle del Cauca", afectacion: "Graves daños - Toque de queda decretado",
    color: "#003893",
    centros: ["Plazoleta Jairo Varela (Av 2N con Cll 34)", "Escuela Nacional del Deporte (Cll 9 #34-01)", "Banco de Alimentos (Cll 24 #6-103)"],
    albergues: ["Unidad Deportiva Panamericana (Cr 52 #4-10)", "Cancha Hockey Miguel Calero", "Diamante de Béisbol (Cr 36 con Cll 5)"],
    numeros: ["Bomberos: (602) 660 6400", "Policía: (602) 333 4000", "Alcaldía: (602) 620 1000", "Cruz Roja: (602) 518 4270", "Defensa Civil: (602) 336 5656"],
    alertas: "Toque de queda activo. Personas atrapadas bajo escombros. Albergues operando.",
  },
  {
    nombre: "San José del Palmar", depto: "Chocó", afectacion: "EPICENTRO - Destrucción total",
    color: "#F4C430",
    centros: ["PMU Parque Principal", "Casco urbano - recepción ayuda aérea"],
    albergues: ["PMU San José del Palmar - Capacidad limitada"],
    numeros: ["Emergencias: 123", "Policía: 112", "Alcaldía: Contactar Gobernación Chocó", "Hospital: Evacuados a Pereira"],
    alertas: "EPICENTRO M7.4. 1,500+ familias sin vivienda. Vías bloqueadas. Solo acceso aéreo. AGUA URGENTE.",
  },
  {
    nombre: "Quibdó", depto: "Chocó", afectacion: "Daños severos - Aislado por derrumbes",
    color: "#0891b2",
    centros: ["Alcaldía Municipal (Cr 2 #24-30)", "Hospital San Francisco (Cr 2 #24-100)"],
    albergues: ["Alcaldía de Quibdó - Refugio 24h"],
    numeros: ["Bomberos: (604) 671 1765", "Policía: (604) 670 9800", "Alcaldía: (604) 671 1455", "Cruz Roja: (604) 671 2560", "Hospital: (604) 670 9000"],
    alertas: "Sin alimentos ni agua. Vías bloqueadas. Lluvias complican rescate. Río Atrato desbordado.",
  },
  {
    nombre: "Manizales", depto: "Caldas", afectacion: "Edificios colapsados - Donación sangre urgente",
    color: "#7c3aed",
    centros: ["Bomberos Palogrande - Donación Sangre", "Hemocentro del Café (Av Santander #65-30)"],
    albergues: [],
    numeros: ["Bomberos: (606) 884 7070", "Policía: (606) 884 3111", "Alcaldía: (606) 887 9700", "Cruz Roja: (606) 884 6666"],
    alertas: "Colapso de edificios. Donación de sangre O+ y O- URGENTE.",
  },
  {
    nombre: "Armenia", depto: "Quindío", afectacion: "Daños moderados - Recibiendo evacuados",
    color: "#059669",
    centros: ["Coliseo del Café (Cr 19 #14-30)"],
    albergues: ["Coliseo del Café - Recibiendo damnificados"],
    numeros: ["Bomberos: (606) 744 6464", "Policía: (606) 740 1000", "Alcaldía: (606) 741 7700", "Hospital: (606) 746 0101"],
    alertas: "Recibiendo heridos evacuados de Pereira y Chocó. Hospital operando.",
  },
];

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: [0, 0, 0.2, 1] as const } }),
};

export default function CiudadesPage() {
  const [activa, setActiva] = useState(0);

  return (
    <div className="space-y-3 sm:space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Ciudades Afectadas</h1>
        <WhatsAppShare text="📍 Ciudades afectadas Terremoto Colombia M7.4 - Pereira, Cali, Quibdó, San José del Palmar y más. Centros de acopio y albergues - helpcolombia.site" className="mt-1" />
        <p className="text-gray-500 text-xs mt-1">Información organizada por ciudad: centros de acopio, albergues, contactos de emergencia</p>
      </div>

      <div className="bg-red-50 border border-red-300 rounded-lg p-2.5 sm:p-3">
        <p className="text-[11px] sm:text-xs text-red-800 font-medium">
          🚨 ESTADO DE DESASTRE NACIONAL · M7.4 · 10 Ago 2026 · 200+ víctimas · Línea de emergencia: <strong>123</strong>
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1 snap-x">
        {CIUDADES_PRIORITARIAS.map((c, i) => (
          <button
            key={c.nombre}
            onClick={() => setActiva(i)}
            className="badge shrink-0 snap-start cursor-pointer transition-all px-2 sm:px-3 py-1 sm:py-1.5"
            style={{
              backgroundColor: activa === i ? c.color : "#f3f4f6",
              color: activa === i ? "#fff" : "#374151",
            }}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {CIUDADES_PRIORITARIAS.map(
        (c, i) =>
          activa === i && (
            <motion.div
              key={c.nombre}
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              custom={0}
              className="space-y-3 sm:space-y-4"
            >
              <div className="rounded-xl p-4 sm:p-5 text-white" style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}dd)` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">📍</span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold">{c.nombre}</h2>
                    <p className="text-white/80 text-[10px] sm:text-xs">{c.depto}</p>
                  </div>
                </div>
                <p className="text-white/90 text-xs mt-1.5 font-medium">{c.afectacion}</p>
              </div>

              <div className="bg-red-100 border border-red-300 rounded-lg p-2.5 sm:p-3">
                <p className="text-[11px] sm:text-xs font-medium text-red-900">⚠️ {c.alertas}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                <div className="card">
                  <h3 className="font-bold text-xs sm:text-sm text-gray-900 mb-1.5">📦 Centros de Acopio</h3>
                  {c.centros.length === 0 ? (
                    <p className="text-[10px] text-gray-400">Sin centros registrados</p>
                  ) : (
                    <ul className="space-y-1">
                      {c.centros.map((ct) => (
                        <li key={ct} className="text-[11px] sm:text-xs text-gray-700 flex items-start gap-1">
                          <span className="text-blue-500 mt-0.5">•</span> {ct}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card">
                  <h3 className="font-bold text-xs sm:text-sm text-gray-900 mb-1.5">🏠 Albergues / Refugios</h3>
                  {c.albergues.length === 0 ? (
                    <p className="text-[10px] text-gray-400">Sin albergues registrados</p>
                  ) : (
                    <ul className="space-y-1">
                      {c.albergues.map((a) => (
                        <li key={a} className="text-[11px] sm:text-xs text-gray-700 flex items-start gap-1">
                          <span className="text-green-500 mt-0.5">•</span> {a}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="card">
                <h3 className="font-bold text-xs sm:text-sm text-gray-900 mb-1.5">📞 Números de Emergencia</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
                  {c.numeros.map((n) => (
                    <a
                      key={n}
                      href={`tel:${n.split(": ")[1]}`}
                      className="text-[11px] sm:text-xs bg-gray-50 hover:bg-gray-100 rounded-lg px-2 py-1.5 text-gray-700 no-underline transition-colors flex items-center gap-1"
                    >
                      <span className="font-medium shrink-0">{n.split(": ")[0]}:</span>
                      <span className="text-blue-700 truncate">{n.split(": ")[1]}</span>
                    </a>
                  ))}
                </div>
              </div>

              {"servicios_especiales" in c && (c as typeof c & { servicios_especiales: { icono: string; titulo: string; descripcion: string; contacto: string; tipo: "whatsapp" | "info" }[] }).servicios_especiales && (
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-gray-900 mb-2">🤝 Servicios Especiales en {c.nombre}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    {((c as typeof c & { servicios_especiales: { icono: string; titulo: string; descripcion: string; contacto: string; tipo: "whatsapp" | "info" }[] }).servicios_especiales!).map((s) => {
                      const colorMap: Record<string, string> = {
                        funerario: "bg-gray-50 border-gray-200",
                        sangre: "bg-red-50 border-red-200",
                        ingenieria: "bg-blue-50 border-blue-200",
                        legal: "bg-purple-50 border-purple-200",
                        bodega: "bg-amber-50 border-amber-200",
                        mascotas: "bg-green-50 border-green-200",
                      };
                      const tipoColor = s.titulo.includes("Funerario") ? "funerario" :
                        s.titulo.includes("Sangre") ? "sangre" :
                        s.titulo.includes("Ingeniería") || s.titulo.includes("Arquitectura") ? "ingenieria" :
                        s.titulo.includes("Legal") ? "legal" :
                        s.titulo.includes("Bodega") ? "bodega" :
                        s.titulo.includes("Mascotas") ? "mascotas" : "funerario";
                      return (
                        <div
                          key={s.titulo}
                          className={`card ${colorMap[tipoColor]}`}
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-base">{s.icono}</span>
                            <span className="font-semibold text-xs sm:text-sm text-gray-900">{s.titulo}</span>
                          </div>
                          <p className="text-[11px] sm:text-xs text-gray-600 mb-1.5">{s.descripcion}</p>
                          {s.tipo === "whatsapp" ? (
                            <a
                              href={`https://wa.me/57${s.contacto}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn text-[11px] sm:text-xs font-medium text-green-700 bg-green-100 hover:bg-green-200 px-2 py-1 rounded-lg"
                            >
                              📱 {s.contacto}
                            </a>
                          ) : (
                            <span className="badge bg-gray-100 text-gray-500">
                              📋 {s.contacto}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-1.5 flex-wrap">
                <Link href="/centros-acopio" className="badge bg-blue-100 text-blue-800 hover:bg-blue-200 no-underline cursor-pointer">
                  Ver todos los centros
                </Link>
                <Link href="/emergencia" className="badge bg-red-100 text-red-800 hover:bg-red-200 no-underline cursor-pointer">
                  Todos los números
                </Link>
                <Link href="/sos" className="badge bg-orange-100 text-orange-800 hover:bg-orange-200 no-underline cursor-pointer">
                  Reportar emergencia
                </Link>
              </div>
            </motion.div>
          )
      )}
    </div>
  );
}

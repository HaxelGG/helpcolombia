"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";
import { cacheApiData, getOfflineData, queueMutation } from "@/lib/offline-db";

const COLORS = {
  yellow: "#F4C430",
  blue: "#003893",
  red: "#CE1126",
  teal: "#0d9488",
};

type Registro = {
  id: string;
  tipo: string;
  nombre_persona: string;
  nombre_reporta: string | null;
  telefono_reporta: string | null;
  ciudad: string | null;
  descripcion: string | null;
  latitud: number | null;
  longitud: number | null;
  edad: number | null;
  genero: string | null;
  caracteristicas: string | null;
  ultima_ubicacion: string | null;
  foto_url: string | null;
  estado: string;
  match_id: string | null;
  created_at: string;
  updated_at: string;
};

const CIUDADES = ["Pereira", "Cali", "San José del Palmar", "Quibdó", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla", "Otra"];

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `Hace ${days}d`;
}

export default function ReunificacionPage() {
  const [tab, setTab] = useState<"busco" | "estoy_bien">("busco");

  const [nombrePersona, setNombrePersona] = useState("");
  const [nombreReporta, setNombreReporta] = useState("");
  const [telefonoReporta, setTelefonoReporta] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [edad, setEdad] = useState("");
  const [genero, setGenero] = useState("");
  const [caracteristicas, setCaracteristicas] = useState("");

  const [enviado, setEnviado] = useState(false);
  const [matchFound, setMatchFound] = useState(false);
  const [loading, setLoading] = useState(false);

  const [registros, setRegistros] = useState<Registro[]>([]);
  const [filtroTipo, setFiltroTipo] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const fetchRegistros = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filtroTipo) params.set("tipo", filtroTipo === "encontrado" ? "busco" : filtroTipo);
      if (filtroTipo === "encontrado") params.set("estado", "encontrado");
      if (busqueda) params.set("q", busqueda);
      else if (!filtroTipo) params.set("tipo", "");

      const res = await fetch(`/api/reunificacion?${params.toString()}`);
      const json = await res.json();
      if (json.data) {
        if (filtroTipo === "encontrado") {
          setRegistros(json.data.filter((r: Registro) => r.estado === "encontrado"));
        } else {
          setRegistros(json.data);
        }
        // Cache for offline
        cacheApiData("/api/reunificacion", json.data);
      }
    } catch {
      // Offline: load from IndexedDB
      const cached = await getOfflineData<Registro>("/api/reunificacion");
      if (cached.length > 0) {
        if (filtroTipo === "encontrado") {
          setRegistros(cached.filter((r: Registro) => r.estado === "encontrado"));
        } else {
          setRegistros(cached);
        }
      }
    }
  }, [filtroTipo, busqueda]);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombrePersona) return;
    setLoading(true);

    try {
      const body: Record<string, unknown> = { tipo: tab, nombre_persona: nombrePersona };
      if (tab === "busco") {
        if (nombreReporta) body.nombre_reporta = nombreReporta;
        if (telefonoReporta) body.telefono_reporta = telefonoReporta;
        if (ciudad) body.ciudad = ciudad;
        if (descripcion) body.descripcion = descripcion;
        if (edad) body.edad = parseInt(edad);
        if (genero) body.genero = genero;
        if (caracteristicas) body.caracteristicas = caracteristicas;
      } else {
        if (ciudad) body.ciudad = ciudad;
        if (descripcion) body.descripcion = descripcion;
      }

      if (!navigator.onLine) {
        // Offline: queue for sync
        await queueMutation("/api/reunificacion", "POST", body);
        setEnviado(true);
        setNombrePersona("");
        setNombreReporta("");
        setTelefonoReporta("");
        setCiudad("");
        setDescripcion("");
        setEdad("");
        setGenero("");
        setCaracteristicas("");
        setLoading(false);
        setTimeout(() => setEnviado(false), 4000);
        return;
      }

      const res = await fetch("/api/reunificacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();

      if (json.match) {
        setMatchFound(true);
        setTimeout(() => setMatchFound(false), 5000);
      }

      setEnviado(true);
      setNombrePersona("");
      setNombreReporta("");
      setTelefonoReporta("");
      setCiudad("");
      setDescripcion("");
      setEdad("");
      setGenero("");
      setCaracteristicas("");

      fetchRegistros();

      setTimeout(() => setEnviado(false), 3000);
    } catch (_) {}
    setLoading(false);
  };

  const tipoLabel: Record<string, string> = {
    busco: "Busco a alguien",
    estoy_bien: "Estoy a salvo",
  };

  const tipoEmoji: Record<string, string> = {
    busco: "🔎",
    estoy_bien: "✅",
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Reunificación Familiar</h1>
        <p className="text-gray-500 text-xs">
          Busca a tus seres queridos o repórtate como persona a salvo tras el terremoto
        </p>
      </div>

      <div className="flex rounded-xl bg-gray-100 p-1 gap-1">
        {(["busco", "estoy_bien"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 px-3 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200 ${
              tab === t
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t === "busco" ? "🔎 BUSCO A ALGUIEN" : "✅ ESTOY A SALVO"}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {matchFound && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="bg-green-50 border border-green-200 rounded-xl p-4 text-center"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ duration: 0.6, repeat: 2 }}
              className="text-4xl mb-2"
            >
              🎉
            </motion.div>
            <p className="text-green-800 font-bold text-sm">
              ¡Match encontrado! Se ha conectado un registro de búsqueda con alguien que reportó estar a salvo.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="card"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === "busco" ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nombre de la persona buscada *
                </label>
                <input
                  className="input"
                  placeholder="Nombre completo"
                  value={nombrePersona}
                  onChange={(e) => setNombrePersona(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tu nombre</label>
                  <input
                    className="input"
                    placeholder="Quién reporta"
                    value={nombreReporta}
                    onChange={(e) => setNombreReporta(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tu teléfono</label>
                  <input
                    className="input"
                    placeholder="300 123 4567"
                    value={telefonoReporta}
                    onChange={(e) => setTelefonoReporta(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Ciudad donde se perdió contacto
                </label>
                <select className="input" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
                  <option value="">Seleccionar ciudad</option>
                  {CIUDADES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Descripción / última ubicación conocida
                </label>
                <textarea
                  className="input min-h-[80px]"
                  placeholder="Describe dónde y cuándo fue la última vez que supiste de esta persona..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Edad</label>
                  <input
                    className="input"
                    type="number"
                    placeholder="Años"
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Género</label>
                  <select className="input" value={genero} onChange={(e) => setGenero(e.target.value)}>
                    <option value="">—</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Características</label>
                  <input
                    className="input"
                    placeholder="Ej: alto, cabello negro"
                    value={caracteristicas}
                    onChange={(e) => setCaracteristicas(e.target.value)}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tu nombre *</label>
                <input
                  className="input"
                  placeholder="Nombre completo"
                  value={nombrePersona}
                  onChange={(e) => setNombrePersona(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Ciudad donde estás</label>
                <select className="input" value={ciudad} onChange={(e) => setCiudad(e.target.value)}>
                  <option value="">Seleccionar ciudad</option>
                  {CIUDADES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Mensaje (opcional)</label>
                <textarea
                  className="input min-h-[80px]"
                  placeholder="Cuéntanos dónde estás, cómo estás, o un mensaje para tu familia..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={!nombrePersona || loading}
            className={`btn btn-primary w-full ${(!nombrePersona || loading) ? "btn-disabled" : ""}`}
            style={{ background: COLORS.teal }}
          >
            {loading ? "Enviando..." : enviado ? "✅ Registrado" : tab === "busco" ? "🔎 Reportar búsqueda" : "✅ Reportarme a salvo"}
          </button>

          {enviado && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-green-600 text-xs font-medium"
            >
              Registro exitoso. Gracias por ayudar a reconectar familias.
            </motion.p>
          )}
        </form>
      </motion.div>

      <div>
        <h2 className="font-bold text-base sm:text-lg mb-3" style={{ color: COLORS.blue }}>
          Registros de Reunificación
        </h2>

        <div className="flex flex-col sm:flex-row gap-2 mb-3">
          <div className="flex-1 relative">
            <input
              className="input pl-9"
              placeholder="Buscar por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select
            className="input sm:w-auto"
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="busco">🔎 Busco a alguien</option>
            <option value="estoy_bien">✅ Estoy a salvo</option>
            <option value="encontrado">🎉 Encontrados</option>
          </select>
        </div>

        {registros.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-400 text-sm">No hay registros aún.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            {registros.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`card ${r.estado === "encontrado" ? "border-green-300 bg-green-50/50" : ""}`}
              >
                <div className="flex items-start justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{tipoEmoji[r.tipo] || "📋"}</span>
                    <div>
                      <span className="font-bold text-sm text-gray-900 block">
                        {r.nombre_persona}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {tipoLabel[r.tipo] || r.tipo}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.estado === "encontrado" && (
                      <span className="badge bg-green-100 text-green-700">✅ ENCONTRADO</span>
                    )}
                    <span className="text-[10px] text-gray-400">{timeAgo(r.created_at)}</span>
                  </div>
                </div>
                {r.ciudad && (
                  <p className="text-xs text-gray-500 mb-1">📍 {r.ciudad}</p>
                )}
                {r.descripcion && (
                  <p className="text-xs text-gray-600 line-clamp-2 mb-1">{r.descripcion}</p>
                )}
                {r.edad && (
                  <p className="text-[10px] text-gray-400">
                    {r.edad} años{r.genero ? ` · ${r.genero}` : ""}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <WhatsAppShare text="🔎 Reunificación Familiar tras terremoto Colombia M7.4 - Busca a tus seres queridos o repórtate a salvo: helpcolombia.site/reunificacion" />
    </div>
  );
}

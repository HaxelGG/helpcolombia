"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOfflineData } from "@/hooks/useOfflineData";
import WhatsAppShare from "@/components/WhatsAppShare";

interface Albergue {
  id: string;
  ciudad: string;
  direccion: string;
  tipo: string;
  capacidad: string;
  contacto_nombre: string;
  contacto_telefono: string;
  servicios: string;
  estado: string;
  created_at: string;
}

const TIPOS = ["refugio", "albergue", "vivienda_temporal"];
const SERVICIOS_OPTS = ["💧 Agua", "⚡ Luz", "🍲 Comida", "🚿 Duchas", "🏥 Médico", "🛏️ Camas", "👶 Bebés"];
const CIUDADES = ["Pereira", "Cali", "Quibdó", "San José del Palmar", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla"];

const CITY_ORDER = ["Pereira", "Cali", "San José del Palmar", "Quibdó", "Nacional"];

function sortCities(a: string, b: string) {
  const ai = CITY_ORDER.indexOf(a); const bi = CITY_ORDER.indexOf(b);
  if (ai >= 0 && bi >= 0) return ai - bi;
  if (ai >= 0) return -1; if (bi >= 0) return 1;
  return a.localeCompare(b);
}

export default function AlberguesPage() {
  const { data: albergues, loading, mutate } = useOfflineData<Albergue>("/api/albergues");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [servicios, setServicios] = useState<string[]>([]);
  const [ciudad, setCiudad] = useState("Pereira");
  const [direccion, setDireccion] = useState("");
  const [tipo, setTipo] = useState("albergue");
  const [capacidad, setCapacidad] = useState("");
  const [contactoNombre, setContactoNombre] = useState("");
  const [contactoTelefono, setContactoTelefono] = useState("");
  const [estado, setEstado] = useState("abierto");

  const toggleServicio = (s: string) => {
    setServicios((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ciudad || !direccion || !contactoNombre || !contactoTelefono) return;
    setSubmitting(true);

    const result = await mutate("POST", {
      ciudad, direccion, tipo, capacidad, contacto_nombre: contactoNombre,
      contacto_telefono: contactoTelefono, servicios: JSON.stringify(servicios), estado,
    });

    if (result?.data || result?.offline) {
      setSuccess(true);
      setShowForm(false);
      setDireccion(""); setCapacidad(""); setContactoNombre(""); setContactoTelefono("");
      setServicios([]);
    }
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 5000);
  };

  const cityGroups = useMemo(() => {
    const groups: Record<string, Albergue[]> = {};
    for (const a of albergues) {
      const c = a.ciudad || "Nacional";
      if (!groups[c]) groups[c] = [];
      groups[c].push(a);
    }
    return Object.entries(groups).sort((a, b) => sortCities(a[0], b[0]));
  }, [albergues]);

  const estadoColor: Record<string, string> = {
    abierto: "bg-green-100 text-green-800",
    lleno: "bg-yellow-100 text-yellow-800",
    cerrado: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Albergues y Refugios</h1>
          <p className="text-gray-500 text-xs">Registro y consulta de albergues temporales para damnificados</p>
        </div>
        <div className="flex gap-2">
          <WhatsAppShare text="🏠 Albergues y refugios disponibles para damnificados del terremoto en Colombia: helpcolombia.site/albergues" className="text-xs" />
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary text-xs">
            {showForm ? "Cancelar" : "+ Registrar"}
          </button>
        </div>
      </div>

      {success && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-green-50 border border-green-300 text-green-800 rounded-xl p-3 text-sm">
          Albergue registrado exitosamente.
        </motion.div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            onSubmit={handleSubmit} className="card space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Ciudad *</label>
                <select value={ciudad} onChange={(e) => setCiudad(e.target.value)} className="input" required>
                  {CIUDADES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Tipo</label>
                <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="input">
                  {TIPOS.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Dirección *</label>
              <input type="text" value={direccion} onChange={(e) => setDireccion(e.target.value)} className="input" required placeholder="Ej: Carrera 7 #17-63, Centro" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Capacidad (personas)</label>
                <input type="number" value={capacidad} onChange={(e) => setCapacidad(e.target.value)} className="input" placeholder="Ej: 200" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Estado</label>
                <select value={estado} onChange={(e) => setEstado(e.target.value)} className="input">
                  <option value="abierto">Abierto</option>
                  <option value="lleno">Lleno</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Contacto *</label>
                <input type="text" value={contactoNombre} onChange={(e) => setContactoNombre(e.target.value)} className="input" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Teléfono *</label>
                <input type="tel" value={contactoTelefono} onChange={(e) => setContactoTelefono(e.target.value)} className="input" required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Servicios disponibles</label>
              <div className="flex flex-wrap gap-1.5">
                {SERVICIOS_OPTS.map((s) => (
                  <button key={s} type="button" onClick={() => toggleServicio(s)}
                    className={`badge cursor-pointer transition-colors ${
                      servicios.includes(s) ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >{s}</button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary w-full py-2.5 rounded-xl font-bold text-sm">
              {submitting ? "Registrando..." : "Registrar Albergue"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-100 animate-pulse rounded-xl h-24" />
          ))}
        </div>
      ) : albergues.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <div className="text-3xl mb-2">🏠</div>
          <p className="text-sm">No hay albergues registrados aún</p>
        </div>
      ) : (
        <div className="space-y-5">
          {cityGroups.map(([c, items]) => (
            <div key={c}>
              <h3 className="text-sm font-bold text-gray-800 pb-1 mb-2 border-b-2 sticky top-12 sm:top-14 bg-gray-50 z-10" style={{ borderColor: "#003893" }}>
                📍 {c} ({items.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {items.map((a) => (
                  <motion.div key={a.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="card">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-sm text-gray-900">{a.tipo?.replace(/_/g, " ") || "Albergue"}</span>
                      <span className={`badge font-bold ${estadoColor[a.estado] || "bg-gray-100"}`}>
                        {a.estado}
                      </span>
                    </div>
                    <p className="text-[13px] text-gray-600">{a.direccion}</p>
                    <div className="flex flex-wrap gap-2 mt-1.5 text-xs text-gray-500">
                      {a.capacidad && <span>👥 {a.capacidad}</span>}
                      <span>👤 {a.contacto_nombre}</span>
                    </div>
                    {a.contacto_telefono && (
                      <a href={`tel:${a.contacto_telefono}`} className="inline-flex items-center gap-1 mt-1.5 text-xs text-blue-700 font-medium no-underline hover:underline">
                        📞 {a.contacto_telefono}
                      </a>
                    )}
                    {a.servicios && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {(() => {
                          try {
                            const parsed = JSON.parse(a.servicios);
                            if (Array.isArray(parsed)) return parsed.map((s: string) => (
                              <span key={s} className="badge bg-gray-100 text-gray-600">{s}</span>
                            ));
                          } catch {}
                          return a.servicios.split(",").filter(Boolean).map((s: string) => (
                            <span key={s} className="badge bg-gray-100 text-gray-600">{s.trim()}</span>
                          ));
                        })()}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

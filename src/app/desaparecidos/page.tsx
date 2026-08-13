"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";

interface Desaparecido {
  id: string;
  nombre: string;
  edad: number | null;
  genero: string | null;
  ciudad: string;
  descripcion: string | null;
  caracteristicas: string | null;
  ropa: string | null;
  ultima_ubicacion: string | null;
  fecha_desaparicion: string | null;
  foto_url: string | null;
  contacto_familiar: string | null;
  telefono_contacto: string | null;
  estado: string;
  created_at: string;
}

const CIUDADES = ["Pereira", "Cali", "Quibdó", "San José del Palmar", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla", "Otro"];

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  const d = Math.floor(h / 24);
  return `hace ${d} días`;
}

export default function DesaparecidosPage() {
  const [desaparecidos, setDesaparecidos] = useState<Desaparecido[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    edad: "",
    genero: "",
    ciudad: "Pereira",
    descripcion: "",
    caracteristicas: "",
    ropa: "",
    ultima_ubicacion: "",
    fecha_desaparicion: "",
    contacto_familiar: "",
    telefono_contacto: "",
    foto: null as File | null,
  });

  const fetchData = async () => {
    try {
      const params = new URLSearchParams();
      if (filtroCiudad) params.set("ciudad", filtroCiudad);
      if (filtroEstado) params.set("estado", filtroEstado);
      if (busqueda) params.set("q", busqueda);
      const res = await fetch(`/api/desaparecidos?${params.toString()}`);
      const json = await res.json();
      if (json.data) setDesaparecidos(json.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [filtroCiudad, filtroEstado, busqueda]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return;
    setEnviando(true);

    const fd = new FormData();
    fd.append("nombre", form.nombre);
    fd.append("ciudad", form.ciudad);
    if (form.edad) fd.append("edad", form.edad);
    if (form.genero) fd.append("genero", form.genero);
    if (form.descripcion) fd.append("descripcion", form.descripcion);
    if (form.caracteristicas) fd.append("caracteristicas", form.caracteristicas);
    if (form.ropa) fd.append("ropa", form.ropa);
    if (form.ultima_ubicacion) fd.append("ultima_ubicacion", form.ultima_ubicacion);
    if (form.fecha_desaparicion) fd.append("fecha_desaparicion", form.fecha_desaparicion);
    if (form.contacto_familiar) fd.append("contacto_familiar", form.contacto_familiar);
    if (form.telefono_contacto) fd.append("telefono_contacto", form.telefono_contacto);
    if (form.foto) fd.append("foto", form.foto);

    try {
      await fetch("/api/desaparecidos", { method: "POST", body: fd });
      setEnviado(true);
      setShowForm(false);
      setForm({ nombre: "", edad: "", genero: "", ciudad: "Pereira", descripcion: "", caracteristicas: "", ropa: "", ultima_ubicacion: "", fecha_desaparicion: "", contacto_familiar: "", telefono_contacto: "", foto: null });
      fetchData();
      setTimeout(() => setEnviado(false), 5000);
    } catch {}
    setEnviando(false);
  };

  const marcarEncontrado = async (id: string) => {
    try {
      await fetch("/api/desaparecidos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado: "encontrado" }),
      });
      fetchData();
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Personas Desaparecidas</h1>
          <p className="text-gray-500 text-xs">Reporta o busca a personas desaparecidas tras el terremoto</p>
        </div>
        <div className="flex gap-2">
          <WhatsAppShare text="🔎 Personas desaparecidas tras el terremoto M7.4 en Colombia. Si buscas a alguien o tienes información, revisa aquí: helpcolombia.site/desaparecidos" className="text-xs" />
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary text-xs">
            {showForm ? "Cancelar" : "+ Reportar Desaparecido"}
          </button>
        </div>
      </div>

      {/* Plataformas ciudadanas de búsqueda */}
      <div className="bg-gradient-to-r from-red-50 via-orange-50 to-red-50 border-2 border-red-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🔎</span>
          <div>
            <h3 className="font-bold text-sm text-red-900">4,344 personas registradas en búsqueda ciudadana</h3>
            <p className="text-[11px] text-red-700">Únete a las plataformas ciudadanas que están localizando desaparecidos:</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <a href="https://desaparecidos.co" target="_blank" rel="noopener noreferrer"
            className="bg-white rounded-xl p-3 border-2 border-red-100 hover:border-red-300 transition-colors no-underline">
            <div className="font-bold text-sm text-red-800">🔎 desaparecidos.co</div>
            <div className="text-[11px] text-gray-600">4,344 personas registradas · Búsqueda por cédula, nombre y foto · Cruza datos con hospitales</div>
          </a>
          <a href="https://colombiatebusca.com" target="_blank" rel="noopener noreferrer"
            className="bg-white rounded-xl p-3 border-2 border-red-100 hover:border-red-300 transition-colors no-underline">
            <div className="font-bold text-sm text-red-800">🇨🇴 Colombia Te Busca</div>
            <div className="text-[11px] text-gray-600">Plataforma ciudadana para registrar y buscar personas desaparecidas</div>
          </a>
        </div>
        <p className="text-[10px] text-red-600">
          📢 Si registraste a alguien aquí, también regístralo en estas plataformas para aumentar las posibilidades de encontrarlo.
        </p>
      </div>

      {enviado && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-300 text-green-800 rounded-xl p-3 text-sm">
          ✅ Reporte registrado. La comunidad podrá ayudarte a buscar.
        </motion.div>
      )}

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <h2 className="font-bold text-gray-900 text-sm">Reportar Persona Desaparecida</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Nombre completo *</label>
                <input value={form.nombre} onChange={(e) => setForm(f => ({ ...f, nombre: e.target.value }))} className="input" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Edad</label>
                <input type="number" value={form.edad} onChange={(e) => setForm(f => ({ ...f, edad: e.target.value }))} className="input" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Género</label>
                <select value={form.genero} onChange={(e) => setForm(f => ({ ...f, genero: e.target.value }))} className="input">
                  <option value="">Seleccionar</option>
                  <option value="masculino">Masculino</option>
                  <option value="femenino">Femenino</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Ciudad *</label>
                <select value={form.ciudad} onChange={(e) => setForm(f => ({ ...f, ciudad: e.target.value }))} className="input" required>
                  {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Última ubicación conocida</label>
              <input value={form.ultima_ubicacion} onChange={(e) => setForm(f => ({ ...f, ultima_ubicacion: e.target.value }))} className="input" placeholder="Ej: Edificio colapsado calle 10, barrio Cuba" />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Fecha de último contacto</label>
              <input type="date" value={form.fecha_desaparicion} onChange={(e) => setForm(f => ({ ...f, fecha_desaparicion: e.target.value }))} className="input" />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Descripción / circunstancias</label>
              <textarea value={form.descripcion} onChange={(e) => setForm(f => ({ ...f, descripcion: e.target.value }))} rows={2} className="input" placeholder="¿Qué estaba haciendo? ¿Dónde estaba cuando pasó el sismo?" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Características físicas</label>
                <input value={form.caracteristicas} onChange={(e) => setForm(f => ({ ...f, caracteristicas: e.target.value }))} className="input" placeholder="Altura, complexión, señales particulares" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Ropa que llevaba</label>
                <input value={form.ropa} onChange={(e) => setForm(f => ({ ...f, ropa: e.target.value }))} className="input" placeholder="Ej: camisa azul, jeans" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Tu nombre (familiar/contacto)</label>
                <input value={form.contacto_familiar} onChange={(e) => setForm(f => ({ ...f, contacto_familiar: e.target.value }))} className="input" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Tu teléfono</label>
                <input type="tel" value={form.telefono_contacto} onChange={(e) => setForm(f => ({ ...f, telefono_contacto: e.target.value }))} className="input" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Foto (opcional)</label>
              <input type="file" accept="image/*" capture="environment" onChange={(e) => { const f = e.target.files?.[0]; if (f) setForm(prev => ({ ...prev, foto: f })); }} className="input" />
            </div>

            <button type="submit" disabled={enviando} className="btn btn-primary w-full">
              {enviando ? "Reportando..." : "Reportar Desaparecido"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="🔍 Buscar por nombre..." className="input text-xs w-40 shrink-0" />
        <select value={filtroCiudad} onChange={(e) => setFiltroCiudad(e.target.value)} className="input text-xs w-32 shrink-0">
          <option value="">Todas las ciudades</option>
          {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="input text-xs w-36 shrink-0">
          <option value="">Todos</option>
          <option value="desaparecido">Desaparecidos</option>
          <option value="encontrado">Encontrados</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1,2,3,4,5,6].map(i => <div key={i} className="bg-gray-100 animate-pulse rounded-2xl h-56" />)}
        </div>
      ) : desaparecidos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-2">🔎</div>
          <p className="text-sm">No hay reportes con estos filtros</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {desaparecidos.map((d) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow ${
                d.estado === "encontrado" ? "border-green-300" : "border-red-200"
              }`}>
              {d.foto_url ? (
                <img src={d.foto_url} alt={d.nombre} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <span className="text-5xl">👤</span>
                </div>
              )}

              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-gray-900">{d.nombre}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    d.estado === "encontrado" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {d.estado === "encontrado" ? "✅ ENCONTRADO" : "🔴 DESAPARECIDO"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-500 mb-2">
                  {d.edad && <span>{d.edad} años</span>}
                  {d.genero && <span className="capitalize">{d.genero}</span>}
                  <span className="font-medium text-gray-700">📍 {d.ciudad}</span>
                </div>

                {d.descripcion && <p className="text-xs text-gray-600 mb-1.5">{d.descripcion.slice(0, 100)}</p>}
                {d.ultima_ubicacion && (
                  <p className="text-[11px] text-gray-500 mb-1.5">📍 Última ubicación: {d.ultima_ubicacion}</p>
                )}
                {d.ropa && <p className="text-[11px] text-gray-500 mb-1.5">👕 {d.ropa}</p>}

                {d.contacto_familiar && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <a href={`tel:${d.telefono_contacto || ""}`} className="text-[11px] text-blue-700 font-medium no-underline hover:underline">
                      📞 {d.contacto_familiar} {d.telefono_contacto ? `(${d.telefono_contacto})` : ""}
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-[10px] text-gray-400">{timeAgo(d.created_at)}</span>
                  {d.estado !== "encontrado" && (
                    <button onClick={() => marcarEncontrado(d.id)}
                      className="text-[11px] bg-green-600 text-white px-2.5 py-1 rounded-lg font-bold cursor-pointer hover:bg-green-700 transition-colors">
                      ✓ Marcar Encontrado
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

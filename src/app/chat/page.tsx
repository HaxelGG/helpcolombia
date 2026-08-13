"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Mensaje {
  id: string;
  ciudad: string;
  mensaje: string;
  created_at: string;
}

interface Zona {
  id: string;
  ciudad: string;
  descripcion: string;
  latitud: number | null;
  longitud: number | null;
  estado: string;
  created_at: string;
}

const CIUDADES = ["Pereira", "Cali", "Quibdó", "San José del Palmar", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla", "Nacional"];

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  return new Date(ts).toLocaleDateString("es-CO");
}

function getDeviceId() {
  let id = localStorage.getItem("anonymous_device_id");
  if (!id) { id = "chat-" + crypto.randomUUID().slice(0, 8); localStorage.setItem("anonymous_device_id", id); }
  return id;
}

export default function ChatPage() {
  const [ciudad, setCiudad] = useState("Pereira");
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [lastSent, setLastSent] = useState(0);
  const [showZonaForm, setShowZonaForm] = useState(false);
  const [zonaCiudad, setZonaCiudad] = useState("Pereira");
  const [zonaDesc, setZonaDesc] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const fetchChat = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat?ciudad=${encodeURIComponent(ciudad)}`);
      const json = await res.json();
      if (json.data) setMensajes(json.data);
    } catch {}
  }, [ciudad]);

  const fetchZonas = useCallback(async () => {
    try {
      const res = await fetch("/api/zonas");
      const json = await res.json();
      if (json.data) setZonas(json.data);
    } catch {}
  }, []);

  useEffect(() => {
    fetchChat();
    fetchZonas();
    const interval = setInterval(() => { fetchChat(); fetchZonas(); }, 5000);
    return () => clearInterval(interval);
  }, [fetchChat, fetchZonas]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  const enviarMensaje = async () => {
    const texto = nuevoMensaje.trim();
    if (!texto || enviando) return;
    const now = Date.now();
    if (now - lastSent < 10000) {
      setNuevoMensaje("");
      return;
    }
    setEnviando(true);
    setLastSent(now);
    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ciudad, mensaje: texto, device_id: getDeviceId() }),
      });
      setNuevoMensaje("");
      fetchChat();
    } catch {}
    setEnviando(false);
  };

  const reportarZona = async () => {
    if (!zonaCiudad || !zonaDesc.trim()) return;
    try {
      await fetch("/api/zonas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ciudad: zonaCiudad, descripcion: zonaDesc }),
      });
      setZonaDesc("");
      setShowZonaForm(false);
      fetchZonas();
    } catch {}
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Comunidad</h1>
          <p className="text-gray-500 text-xs">Coordinación en tiempo real entre vecinos y voluntarios</p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          En vivo
        </span>
      </div>

      {/* City selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {CIUDADES.map((c) => (
          <button key={c} onClick={() => setCiudad(c)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
              ciudad === c ? "bg-blue-600 text-white shadow-md" : "bg-white border border-gray-200 text-gray-600 hover:border-blue-300"
            }`}>
            {c}
          </button>
        ))}
      </div>

      {/* Desktop: 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Chat column (2/3 on desktop) */}
        <div className="lg:col-span-2 flex flex-col h-[60vh] lg:h-[65vh]">
          <div className="bg-white border border-gray-200 rounded-2xl flex-1 flex flex-col overflow-hidden">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm">💬</span>
                <div>
                  <div className="font-bold text-sm text-gray-900">Chat de {ciudad}</div>
                  <div className="text-[10px] text-gray-400">{mensajes.length} mensajes · anónimo</div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2" style={{ backgroundColor: "#F8F7F4" }}>
              {mensajes.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-3xl mb-2">💬</div>
                  <p className="text-sm">No hay mensajes aún</p>
                  <p className="text-xs mt-1">Sé el primero en coordinar ayuda en {ciudad}.</p>
                </div>
              ) : (
                mensajes.map((m) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl rounded-bl-md border border-gray-100 px-3 py-2 shadow-sm max-w-[90%]">
                    <div className="flex items-center justify-between mb-0.5 gap-3">
                      <span className="text-[10px] font-bold text-blue-700">👤 Vecino anónimo</span>
                      <span className="text-[10px] text-gray-400 shrink-0">{timeAgo(m.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-800 leading-relaxed">{m.mensaje}</p>
                  </motion.div>
                ))
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-100 bg-white shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nuevoMensaje}
                  onChange={(e) => setNuevoMensaje(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") enviarMensaje(); }}
                  placeholder={`Coordina ayuda en ${ciudad}...`}
                  className="input flex-1"
                  maxLength={300}
                />
                <button onClick={enviarMensaje} disabled={enviando || !nuevoMensaje.trim()}
                  className="btn btn-primary shrink-0 px-4">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 text-center">
                Mensajes anónimos · Máx 1 cada 10 segundos · Respeta a los demás
              </p>
            </div>
          </div>
        </div>

        {/* Zones column (1/3 on desktop) */}
        <div className="space-y-3">
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-sm text-gray-900">📍 Zonas Sin Atender</h2>
              <span className="text-[10px] bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-bold">{zonas.length}</span>
            </div>

            <button onClick={() => setShowZonaForm(!showZonaForm)}
              className="btn btn-primary w-full text-sm mb-3">
              {showZonaForm ? "✕ Cancelar" : "+ Reportar Zona Sin Atender"}
            </button>

            <AnimatePresence>
              {showZonaForm && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-3">
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 space-y-2">
                    <select value={zonaCiudad} onChange={(e) => setZonaCiudad(e.target.value)} className="input text-sm">
                      {CIUDADES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <textarea value={zonaDesc} onChange={(e) => setZonaDesc(e.target.value)} rows={3}
                      className="input text-sm" placeholder="¿Qué zona no ha recibido ayuda? Ej: Vereda La Italia - sin agua ni alimentos. 50 familias." />
                    <button onClick={reportarZona} className="btn btn-primary w-full text-sm">Reportar Zona</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2 max-h-[45vh] lg:max-h-[50vh] overflow-y-auto">
              {zonas.length === 0 ? (
                <p className="text-center text-sm text-gray-400 py-6">No hay zonas reportadas.</p>
              ) : (
                zonas.map((z) => (
                  <div key={z.id} className="bg-white border-l-4 border-orange-500 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-orange-700">📍 {z.ciudad}</span>
                      <span className="text-[10px] text-gray-400">{timeAgo(z.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-800">{z.descripcion}</p>
                    <span className="inline-block mt-1.5 text-[10px] bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-bold">
                      ⚠️ SIN ATENDER
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BanderaColombia from "@/components/BanderaColombia";
import LiveLocation from "@/components/LiveLocation";
import VoiceReport from "@/components/VoiceReport";
import QRRelay from "@/components/QRRelay";
import QRScanner from "@/components/QRScanner";
import AvisarFamilia from "@/components/AvisarFamilia";
import { useOnlineStatus } from "@/hooks/useOfflineData";
import { enqueueMessage, syncOutbox, startSync, stopSync } from "@/lib/sync-manager";
import { sendEmergencyBySMS, generateSMSMessage } from "@/lib/sms-fallback";

const C = { yellow: "#F4C430", blue: "#003893", red: "#CE1126" };
const COLORS = C;

const TIPOS = [
  { id: "atrapado", icon: "🆘", label: "ESTOY ATRAPADO", desc: "Persona atrapada bajo escombros o en zona de riesgo" },
  { id: "personas_atrapadas", icon: "👥", label: "HAY PERSONAS ATRAPADAS", desc: "Múltiples personas atrapadas" },
  { id: "medico", icon: "🩸", label: "NECESITO ATENCIÓN MÉDICA", desc: "Heridos que requieren atención urgente" },
  { id: "agua", icon: "💧", label: "NECESITAMOS AGUA", desc: "Sin acceso a agua potable" },
  { id: "alimentos", icon: "🍞", label: "NECESITAMOS ALIMENTOS", desc: "Sin acceso a alimentos" },
  { id: "desaparecido", icon: "🔎", label: "ESTOY BUSCANDO A ALGUIEN", desc: "Persona desaparecida" },
  { id: "a_salvo", icon: "🟢", label: "ESTAMOS A SALVO", desc: "Informar que estás a salvo" },
  { id: "info", icon: "📢", label: "OTRA INFORMACIÓN", desc: "Información relevante para equipos de rescate" },
];

const PRIORIDADES = [
  { id: "critica", icon: "🔴", label: "CRÍTICO", desc: "Necesito ayuda inmediata. Peligro de vida." },
  { id: "urgente", icon: "🟠", label: "URGENTE", desc: "Necesitamos ayuda pronto." },
  { id: "moderado", icon: "🟡", label: "MODERADO", desc: "Necesitamos asistencia." },
  { id: "informativo", icon: "🟢", label: "INFORMACIÓN", desc: "Información o aviso." },
];

const FILTROS_TIPO = [
  { id: "", label: "TODO" },
  { id: "atrapado", label: "🆘 ATRAPADOS" },
  { id: "personas_atrapadas", label: "👥 ATRAPADOS" },
  { id: "medico", label: "🩸 MÉDICO" },
  { id: "desaparecido", label: "🔎 DESAPARECIDOS" },
  { id: "agua", label: "💧 SUMINISTROS" },
  { id: "alimentos", label: "🍞 SUMINISTROS" },
  { id: "a_salvo", label: "🟢 A SALVO" },
];

interface MuroMessage {
  id: string; client_id: string; tipo: string; prioridad: string; mensaje: string;
  latitud: number | null; longitud: number | null; precision_gps: number | null;
  location_timestamp: string | null; personas_count: number | null;
  heridos_count: number | null; ninos_count: number | null; adultos_mayores_count: number | null;
  direccion: string | null; referencia: string | null; ciudad: string | null;
  estado: string; rescue_priority_score: number; created_at: string;
}

const prioridadColor: Record<string, string> = {
  critica: "border-red-600 bg-red-50/50",
  urgente: "border-orange-500 bg-orange-50/50",
  moderado: "border-yellow-500 bg-yellow-50/50",
  informativo: "border-blue-500 bg-blue-50/50",
};

const prioridadBadge: Record<string, string> = {
  critica: "bg-red-600 text-white",
  urgente: "bg-orange-500 text-white",
  moderado: "bg-yellow-500 text-black",
  informativo: "bg-blue-500 text-white",
};

const estadoBadge: Record<string, string> = {
  pendiente: "bg-red-100 text-red-800",
  en_proceso: "bg-blue-100 text-blue-800",
  resuelto: "bg-green-100 text-green-800",
  cancelado: "bg-gray-100 text-gray-800",
};

function timeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Ahora";
  if (m < 60) return `Hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Hace ${h}h`;
  return `Hace ${Math.floor(h / 24)}d`;
}

function getDeviceId() {
  let id = localStorage.getItem("anonymous_device_id");
  if (!id) { id = "dev-" + crypto.randomUUID().slice(0, 8); localStorage.setItem("anonymous_device_id", id); }
  return id;
}

export default function MuroPage() {
  const online = useOnlineStatus();
  const [view, setView] = useState<"wall" | "create">("wall");
  const [messages, setMessages] = useState<MuroMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState("");
  const [syncCount, setSyncCount] = useState(0);
  const [sortCercano, setSortCercano] = useState(false);
  const [userCoords, setUserCoords] = useState<{lat: number; lng: number} | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);

  const [step, setStep] = useState(0);
  const [tipo, setTipo] = useState("");
  const [prioridad, setPrioridad] = useState("urgente");
  const [mensaje, setMensaje] = useState("");
  const [personas, setPersonas] = useState("");
  const [heridos, setHeridos] = useState("");
  const [ninos, setNinos] = useState("");
  const [adultosMayores, setAdultosMayores] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsPrecision, setGpsPrecision] = useState<number | null>(null);
  const [gpsTime, setGpsTime] = useState<string | null>(null);
  const [direccion, setDireccion] = useState("");
  const [referencia, setReferencia] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; offline: boolean; id: string } | null>(null);
  const [showQR, setShowQR] = useState(false);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/muro${filtro ? `?tipo=${filtro}` : ""}`);
      if (res.ok) { const json = await res.json(); setMessages(json.data || []); }
    } catch {}
    setLoading(false);
  }, [filtro]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);
  useEffect(() => {
    startSync(async () => {
      const count = await syncOutbox();
      if (count > 0) { setSyncCount((p) => p + count); fetchMessages(); }
    });
    return () => stopSync();
  }, [fetchMessages]);

  const handleGPS = () => {
    if (!navigator.geolocation) { alert("Tu dispositivo no soporta GPS."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGpsPrecision(Math.round(pos.coords.accuracy));
        setGpsTime(new Date().toISOString());
      },
      () => { alert("No se pudo obtener tu ubicación. Introdúcela manualmente."); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const handleSortCercano = () => {
    if (sortCercano) {
      setSortCercano(false);
      setUserCoords(null);
      return;
    }
    if (userCoords) {
      setSortCercano(true);
      return;
    }
    if (!navigator.geolocation) {
      alert("Tu dispositivo no soporta GPS.");
      return;
    }
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSortCercano(true);
        setGettingLocation(false);
      },
      () => {
        alert("No se pudo obtener tu ubicación.");
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  const sortedMessages = useMemo(() => {
    if (!sortCercano || !userCoords) return messages;
    return [...messages].sort((a, b) => {
      const distA = a.latitud && a.longitud
        ? Math.hypot(a.latitud - userCoords.lat, a.longitud - userCoords.lng)
        : Infinity;
      const distB = b.latitud && b.longitud
        ? Math.hypot(b.latitud - userCoords.lat, b.longitud - userCoords.lng)
        : Infinity;
      return distA - distB;
    });
  }, [messages, sortCercano, userCoords]);

  const handleSave = async () => {
    if (!tipo) return;
    setSending(true);
    const deviceId = getDeviceId();
    const clientId = `client-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const payload = {
      client_id: clientId, device_id: deviceId, tipo, prioridad,
      mensaje: mensaje || null, latitud: lat, longitud: lng, precision_gps: gpsPrecision,
      location_timestamp: gpsTime, personas_count: personas ? parseInt(personas) : null,
      heridos_count: heridos ? parseInt(heridos) : null, ninos_count: ninos ? parseInt(ninos) : null,
      adultos_mayores_count: adultosMayores ? parseInt(adultosMayores) : null,
      direccion: direccion || null, referencia: referencia || null,
    };

    if (navigator.onLine) {
      try {
        const res = await fetch("/api/muro", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
        if (res.ok) {
          const json = await res.json();
          setResult({ ok: true, offline: false, id: json.data.id });
        } else {
          setResult({ ok: false, offline: false, id: "" });
        }
      } catch {
        setResult({ ok: false, offline: false, id: "" });
      }
    } else {
      await enqueueMessage({ id: clientId, client_id: clientId, endpoint: "/api/muro", payload, status: "queued", attempts: 0, last_attempt: 0, created: Date.now() });
      setResult({ ok: true, offline: true, id: clientId });
    }
    setSending(false);
  };

  const resetForm = () => {
    setStep(0); setTipo(""); setPrioridad("urgente"); setMensaje("");
    setPersonas(""); setHeridos(""); setNinos(""); setAdultosMayores("");
    setLat(null); setLng(null); setGpsPrecision(null); setGpsTime(null);
    setDireccion(""); setReferencia(""); setResult(null);
  };

  const totalSteps = 4;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Muro de Supervivencia</h1>
          <p className="text-gray-500 text-xs">Mensajes de emergencia · Funciona sin internet</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setView("wall"); resetForm(); }}
            className={`btn text-xs ${view === "wall" ? "bg-gray-900 text-white" : "btn-secondary"}`}>
            📋 Muro
          </button>
          <button onClick={() => { setView("create"); resetForm(); }}
            className={`btn text-xs ${view === "create" ? "btn-primary" : "btn-secondary"}`}>
            🆘 Crear Emergencia
          </button>
        </div>
      </div>

      <div className={`rounded-xl p-3 text-xs font-medium flex items-center gap-2 ${online ? "bg-green-50 border border-green-200 text-green-800" : "bg-amber-50 border border-amber-200 text-amber-800"}`}>
        <span className={`w-2 h-2 rounded-full ${online ? "bg-green-500" : "bg-amber-500"}`} />
        {online ? "CONECTADO" : "SIN INTERNET"}
        {!online && " · Los mensajes nuevos se guardarán en tu dispositivo."}
        {syncCount > 0 && ` · ${syncCount} mensajes sincronizados`}
      </div>

      <AnimatePresence mode="wait">
        {view === "create" && (
          <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {result ? (
              <div className={`rounded-2xl p-6 text-center space-y-3 ${result.offline ? "bg-amber-50 border-2 border-amber-300" : "bg-green-50 border-2 border-green-300"}`}>
                <div className="text-5xl">{result.offline ? "🟠" : "🟢"}</div>
                <h2 className="text-xl font-bold">{result.offline ? "MENSAJE GUARDADO EN TU DISPOSITIVO" : "EMERGENCIA RECIBIDA"}</h2>
                <p className="text-sm">{result.offline ? "No tienes conexión a Internet. Tu emergencia está guardada de forma segura. Se enviará automáticamente cuando recuperes conexión." : "Tu mensaje ya está disponible para los equipos de respuesta."}</p>
                {result.offline && <p className="text-xs text-amber-700 font-medium">⚠️ No cierres ni desinstales la aplicación si quieres conservar este mensaje.</p>}
                <div className="pt-2 space-y-2">
                  <button onClick={() => { setView("wall"); resetForm(); }} className="btn btn-primary w-full py-3 rounded-xl font-bold">Ver Muro</button>
                  <button onClick={resetForm} className="btn btn-secondary w-full py-3 rounded-xl font-bold">Crear otra emergencia</button>
                  <button onClick={() => setShowQR(true)} className="btn w-full py-3 rounded-xl font-bold" style={{ background: "#7c3aed", color: "white" }}>
                    📱 Generar QR de Emergencia
                  </button>
                </div>
                <p className="text-xs">
                  📱 ¿Sin internet pero con señal?{" "}
                  <button onClick={() => {
                    const smsMsg = generateSMSMessage({
                      tipo,
                      lat: lat ?? undefined,
                      lng: lng ?? undefined,
                      mensaje: mensaje || undefined,
                      personas: personas ? parseInt(personas) : undefined,
                      heridos: heridos ? parseInt(heridos) : undefined,
                    });
                    sendEmergencyBySMS("123", smsMsg);
                  }} className="text-blue-600 underline text-xs cursor-pointer">Enviar por SMS al 123</button>
                </p>
                {showQR && <QRRelay data={{tipo, prioridad, mensaje, lat, lng, personas, heridos, clientId: result?.id}} onClose={() => setShowQR(false)} />}
                
                {/* Avisar a la familia */}
                <div className="mt-4 text-left">
                  <AvisarFamilia lat={lat} lng={lng} mensaje={mensaje} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-1">
                  {Array.from({ length: totalSteps }).map((_, i) => (
                    <div key={i} className="flex-1 h-1.5 rounded-full transition-colors" style={{ backgroundColor: i <= step ? COLORS.red : "#e5e7eb" }} />
                  ))}
                </div>

                {step === 0 && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-gray-900 text-center">¿QUÉ ESTÁ PASANDO?</h2>
                    <div className="grid grid-cols-1 gap-2">
                      {TIPOS.map((t) => (
                        <button key={t.id} onClick={() => { setTipo(t.id); setStep(1); }}
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left cursor-pointer transition-all ${tipo === t.id ? "border-red-600 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                          <span className="text-2xl">{t.icon}</span>
                          <div><div className="font-bold text-sm">{t.label}</div><div className="text-xs text-gray-500">{t.desc}</div></div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-gray-900 text-center">¿QUÉ TAN URGENTE ES?</h2>
                    <div className="grid grid-cols-1 gap-2">
                      {PRIORIDADES.map((p) => (
                        <button key={p.id} onClick={() => { setPrioridad(p.id); setStep(2); }}
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left cursor-pointer transition-all ${prioridad === p.id ? "border-red-600 bg-red-50" : "border-gray-200 hover:border-gray-300"}`}>
                          <span className="text-2xl">{p.icon}</span>
                          <div><div className="font-bold text-sm">{p.label}</div><div className="text-xs text-gray-500">{p.desc}</div></div>
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setStep(0)} className="text-xs text-gray-400 underline cursor-pointer">← Volver</button>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-gray-900 text-center">DETALLES</h2>

                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="block text-xs font-medium text-gray-600 mb-0.5">Personas</label><input type="number" value={personas} onChange={e => setPersonas(e.target.value)} className="input" /></div>
                      <div><label className="block text-xs font-medium text-gray-600 mb-0.5">Heridos</label><input type="number" value={heridos} onChange={e => setHeridos(e.target.value)} className="input" /></div>
                      <div><label className="block text-xs font-medium text-gray-600 mb-0.5">Niños</label><input type="number" value={ninos} onChange={e => setNinos(e.target.value)} className="input" /></div>
                      <div><label className="block text-xs font-medium text-gray-600 mb-0.5">Adultos mayores</label><input type="number" value={adultosMayores} onChange={e => setAdultosMayores(e.target.value)} className="input" /></div>
                    </div>

                    <button onClick={() => setStep(3)} className="btn btn-primary w-full py-3 rounded-xl font-bold">
                      Continuar →
                    </button>
                    <button onClick={() => setStep(1)} className="w-full text-xs text-gray-400 underline cursor-pointer">← Volver</button>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-gray-900 text-center">📍 ¿DÓNDE ESTÁS?</h2>
                    
                    <button onClick={handleGPS} className="btn w-full py-3 rounded-xl font-bold" style={{ background: "#2563eb", color: "white" }}>
                      📍 OBTENER MI UBICACIÓN
                    </button>

                    <LiveLocation />

                    {lat && lng && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs space-y-1">
                        <p className="font-medium text-blue-900">📍 Ubicación detectada</p>
                        <p className="text-blue-700">Precisión: ±{gpsPrecision}m</p>
                      </div>
                    )}

                    {(!lat || gpsPrecision && gpsPrecision > 50) && (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500">O describe tu ubicación manualmente:</p>
                        <input type="text" value={direccion} onChange={e => setDireccion(e.target.value)} placeholder="Dirección, barrio, edificio..." className="input" />
                        <input type="text" value={referencia} onChange={e => setReferencia(e.target.value)} placeholder="Punto de referencia (ej: detrás de la iglesia)" className="input" />
                      </div>
                    )}

                    <div>
                      <VoiceReport onText={(text) => setMensaje((prev) => prev + " " + text)} />
                      <label className="block text-xs font-medium text-gray-600 mb-1">CUENTA QUÉ ESTÁ PASANDO</label>
                      <textarea value={mensaje} onChange={e => setMensaje(e.target.value.slice(0, 1000))} placeholder="Ej: Estamos atrapados en el tercer piso. Somos 4 personas. Una persona está herida." rows={3} className="input" maxLength={1000} />
                      <p className="text-[10px] text-gray-400 text-right">{mensaje.length}/1000</p>
                    </div>

                    <button onClick={handleSave} disabled={sending} className="btn btn-primary w-full py-4 rounded-2xl font-extrabold text-lg shadow-lg">
                      {sending ? "GUARDANDO..." : "🆘 GUARDAR MI EMERGENCIA"}
                    </button>
                    <p className="text-center text-xs">
                      📱 ¿Sin internet pero con señal?{" "}
                      <button onClick={() => {
                        const smsMsg = generateSMSMessage({
                          tipo,
                          lat: lat ?? undefined,
                          lng: lng ?? undefined,
                          mensaje: mensaje || undefined,
                          personas: personas ? parseInt(personas) : undefined,
                          heridos: heridos ? parseInt(heridos) : undefined,
                        });
                        sendEmergencyBySMS("123", smsMsg);
                      }} className="text-blue-600 underline text-xs cursor-pointer">Enviar por SMS al 123</button>
                    </p>
                    <button onClick={() => setStep(2)} className="w-full text-xs text-gray-400 underline cursor-pointer">← Volver</button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {view === "wall" && (
          <motion.div key="wall" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="card p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Filtrar por tipo</p>
                <button
                  onClick={handleSortCercano}
                  disabled={gettingLocation}
                  className={`badge shrink-0 cursor-pointer transition-colors ${
                    sortCercano ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {gettingLocation ? "📍 Obteniendo..." : sortCercano ? "📍 Más cercanos ✓" : "📍 Más cercanos"}
                </button>
              </div>
              <div className="flex gap-1 overflow-x-auto pb-1">
                {FILTROS_TIPO.map((f) => (
                  <button key={f.id} onClick={() => { setFiltro(f.id); fetchMessages(); }}
                    className={`badge shrink-0 cursor-pointer transition-colors ${
                      filtro === f.id ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <QRScanner />

            {loading ? (
              <div className="space-y-2 mt-3">
                {[1,2,3].map(i => <div key={i} className="bg-gray-100 animate-pulse rounded-xl h-24" />)}
              </div>
            ) : sortedMessages.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-2">🆘</div>
                <p className="text-sm">No hay mensajes aún</p>
                <button onClick={() => setView("create")} className="btn btn-primary mt-3">Crear primera emergencia</button>
              </div>
            ) : (
              <div className="space-y-3 mt-3">
                {sortedMessages.map((m) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`card border-l-4 ${prioridadColor[m.prioridad] || "border-gray-300"}`}>
                    
                    <div className="flex items-center justify-between mb-1">
                      <span className={`badge ${prioridadBadge[m.prioridad]}`}>
                        {m.prioridad.toUpperCase()}
                      </span>
                      <div className="flex items-center gap-2">
                        {sortCercano && userCoords && m.latitud && m.longitud && (
                          <span className="text-[10px] text-blue-600 font-medium">
                            {Math.round(Math.hypot(m.latitud - userCoords.lat, m.longitud - userCoords.lng) * 111000)}m
                          </span>
                        )}
                        <span className="text-[10px] text-gray-400">{timeAgo(m.created_at)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{TIPOS.find(t => t.id === m.tipo)?.icon || "🆘"}</span>
                      <span className="font-bold text-sm text-gray-900">{TIPOS.find(t => t.id === m.tipo)?.label || m.tipo}</span>
                    </div>

                    {m.mensaje && <p className="text-sm text-gray-700 mb-2">{m.mensaje}</p>}

                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-500">
                      {m.personas_count && <span>👥 {m.personas_count} personas</span>}
                      {m.heridos_count && <span>🩸 {m.heridos_count} heridos</span>}
                      {m.ninos_count && <span>👶 {m.ninos_count} niños</span>}
                      {m.adultos_mayores_count && <span>🧓 {m.adultos_mayores_count} mayores</span>}
                    </div>

                    {(m.direccion || m.latitud) && (
                      <div className="mt-2 text-[10px] text-gray-500">
                        {m.latitud && m.longitud && (
                          <a href={`https://www.google.com/maps?q=${m.latitud},${m.longitud}`} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 font-medium no-underline hover:underline mr-3">
                            📍 VER EN MAPA {m.precision_gps ? `(±${m.precision_gps}m)` : ""}
                          </a>
                        )}
                        {m.direccion && <span>{m.direccion}</span>}
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-2">
                      <span className={`badge font-medium ${estadoBadge[m.estado] || "bg-gray-100"}`}>
                        {m.estado === "pendiente" ? "🔴 PENDIENTE" : m.estado === "en_proceso" ? "🟠 EN PROCESO" : m.estado === "resuelto" ? "🟢 RESUELTO" : m.estado}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

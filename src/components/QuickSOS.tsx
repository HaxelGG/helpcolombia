"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function QuickSOS() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [offline, setOffline] = useState(false);

  const handleSOS = async () => {
    setSending(true);
    const payload: Record<string, unknown> = {
      tipo: "atrapado",
      prioridad: "critica",
      client_id: "sos-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      device_id: localStorage.getItem("anonymous_device_id") || "anon",
    };

    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 5000, maximumAge: 30000 });
        });
        payload.latitud = pos.coords.latitude;
        payload.longitud = pos.coords.longitude;
        payload.precision_gps = Math.round(pos.coords.accuracy);
      } catch {}
    }

    if (navigator.onLine) {
      try {
        const res = await fetch("/api/muro", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
        setOffline(!res.ok);
      } catch { setOffline(true); }
    } else {
      setOffline(true);
      try {
        const { enqueueMessage } = await import("@/lib/sync-manager");
        await enqueueMessage({ id: payload.client_id as string, client_id: payload.client_id as string, endpoint: "/api/muro", payload, status: "queued", attempts: 0, last_attempt: 0, created: Date.now() });
      } catch {}
    }

    setSending(false);
    setDone(true);
    setTimeout(() => { setOpen(false); setDone(false); setStep(0); }, 6000);
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-3 sm:right-4 z-50 w-14 h-14 rounded-full bg-red-600 text-white shadow-2xl flex items-center justify-center font-extrabold text-sm cursor-pointer"
        whileTap={{ scale: 0.9 }}
        animate={{ boxShadow: ["0 4px 20px rgba(206,17,38,0.4)", "0 4px 40px rgba(206,17,38,0.7)", "0 4px 20px rgba(206,17,38,0.4)"] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <span className="text-lg">SOS</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[65] bg-black/60 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => { if (!sending) { setOpen(false); setDone(false); setStep(0); } }}
          >
            <motion.div
              className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              {done ? (
                <div className="space-y-3">
                  <div className="text-5xl">{offline ? "🟠" : "🟢"}</div>
                  <h2 className="text-xl font-bold">{offline ? "EMERGENCIA GUARDADA" : "EMERGENCIA ENVIADA"}</h2>
                  <p className="text-sm text-gray-600">{offline ? "Se enviará automáticamente cuando recuperes conexión" : "Los equipos de respuesta han sido notificados"}</p>
                  <p className="text-xs text-gray-400">Cierra en 6 segundos...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-4xl">🆘</div>
                  <h2 className="text-xl font-bold text-gray-900">EMERGENCIA RÁPIDA</h2>
                  <p className="text-sm text-gray-600">Se enviará tu ubicación GPS y una alerta crítica a los equipos de rescate.</p>
                  {step === 0 ? (
                    <button onClick={() => setStep(1)} className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg cursor-pointer">
                      ENVIAR SOS AHORA
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 font-medium">¿Confirmas el envío de emergencia?</p>
                      <button onClick={handleSOS} disabled={sending} className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg cursor-pointer disabled:opacity-50">
                        {sending ? "OBTENIENDO GPS..." : "✅ SÍ, ENVIAR SOS"}
                      </button>
                      <button onClick={() => setStep(0)} className="text-xs text-gray-400 underline cursor-pointer">Cancelar</button>
                    </div>
                  )}
                  <p className="text-[10px] text-gray-400">También puedes ir al <a href="/muro" className="text-blue-600 underline">Muro de Supervivencia</a> para más opciones.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

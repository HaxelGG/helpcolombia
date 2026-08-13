"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LiveLocation() {
  const [active, setActive] = useState(false);
  const [coords, setCoords] = useState<{lat: number; lng: number; acc: number; time: number} | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const watchRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, []);

  const startSharing = () => {
    if (!navigator.geolocation) return;
    setActive(true);
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy), time: Date.now() };
        setCoords(c);
        setShareUrl(`https://maps.google.com/?q=${c.lat},${c.lng}`);
      },
      () => setActive(false),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  };

  const stopSharing = () => {
    if (watchRef.current) { navigator.geolocation.clearWatch(watchRef.current); watchRef.current = null; }
    setActive(false);
    setCoords(null);
  };

  const copyLink = () => {
    if (shareUrl) { navigator.clipboard.writeText(shareUrl).catch(() => {}); }
  };

  return (
    <>
      {!active ? (
        <button onClick={startSharing}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer">
          📍 Compartir mi ubicación en vivo
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
              <span className="font-bold text-sm text-blue-900">UBICACIÓN EN VIVO</span>
            </div>
            <button onClick={stopSharing} className="text-xs text-red-600 font-bold cursor-pointer">Detener</button>
          </div>
          {coords && (
            <>
              <p className="text-xs text-blue-700">📍 {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)} ±{coords.acc}m</p>
              <p className="text-xs text-blue-600">Actualizado: {new Date(coords.time).toLocaleTimeString()}</p>
              <div className="flex gap-2">
                <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg font-bold no-underline">
                  Abrir en Google Maps
                </a>
                <button onClick={copyLink} className="text-xs bg-white border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg font-bold cursor-pointer">
                  📋 Copiar enlace
                </button>
              </div>
              <p className="text-[10px] text-blue-500">Comparte este enlace con rescatistas para que vean tu ubicación en tiempo real.</p>
            </>
          )}
        </motion.div>
      )}
    </>
  );
}

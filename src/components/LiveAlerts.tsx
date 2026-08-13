"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Alert {
  id: string;
  titulo: string;
  descripcion: string;
  ciudad: string;
}

export default function LiveAlerts() {
  const [show, setShow] = useState(false);
  const [current, setCurrent] = useState<Alert | null>(null);
  const lastIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    const check = async () => {
      try {
        const res = await fetch("/api/emergencias?estado=pendiente");
        const json = await res.json();
        const newItems = (json.data || []).filter((e: any) => !lastIds.current.has(e.id));
        
        if (newItems.length > 0 && lastIds.current.size > 0) {
          const first = newItems[0];
          setCurrent({
            id: first.id,
            titulo: first.tipo === "persona_atrapada" ? "🚨 PERSONA ATRAPADA" : "🚨 NUEVA EMERGENCIA",
            descripcion: first.descripcion.slice(0, 100),
            ciudad: first.ciudad || "Colombia",
          });
          setShow(true);
          setTimeout(() => setShow(false), 10000);

          // Browser notification if permitted
          if (Notification.permission === "granted") {
            new Notification("Colombia Responde", {
              body: `${first.tipo}: ${first.descripcion.slice(0, 80)}`,
              icon: "/icons/icon-192.png",
            });
          }
        }

        lastIds.current = new Set((json.data || []).map((e: any) => e.id));
      } catch {}
    };

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    check();
    interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {show && current && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-16 left-3 right-3 sm:left-auto sm:right-4 sm:w-96 z-[55] bg-red-600 text-white rounded-2xl shadow-2xl p-4 cursor-pointer"
          onClick={() => setShow(false)}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚨</span>
            <div className="flex-1">
              <div className="font-bold text-sm">{current.titulo}</div>
              <div className="text-xs text-white/90 mt-0.5">{current.descripcion}</div>
              <div className="text-[10px] text-white/70 mt-1">📍 {current.ciudad} · Toca para cerrar</div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

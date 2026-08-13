"use client";

import { useState, useEffect } from "react";
import { useOnlineStatus } from "@/hooks/useOfflineData";
import { getOutboxMessages } from "@/lib/sync-manager";
import { motion, AnimatePresence } from "framer-motion";

export default function OfflineIndicator() {
  const online = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    if (!online) {
      getOutboxMessages().then((items) => setPendingCount(items.length));
    }
  }, [online]);

  useEffect(() => {
    // First-visit offline overlay
    if (!online) {
      const seen = sessionStorage.getItem("offline_overlay_seen");
      if (!seen) {
        setShowOverlay(true);
        sessionStorage.setItem("offline_overlay_seen", "1");
        const timer = setTimeout(() => setShowOverlay(false), 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [online]);

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowOverlay(false)}
            className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-6 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl"
            >
              <div className="text-5xl mb-4">📡</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Estás sin internet
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Colombia Responde funciona sin conexión. Estas secciones están disponibles ahora mismo:
              </p>
              <div className="text-left space-y-1.5 mb-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span>Muro de Supervivencia</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span>SOS</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span>Emergencias</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500 font-bold">✓</span>
                  <span>Números de Emergencia</span>
                </div>
              </div>
              <p className="text-xs text-gray-400">
                Toca cualquier lugar para cerrar
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!online && (
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-[60] bg-amber-500 text-black text-center text-xs font-semibold py-1.5 px-4"
          >
            Sin conexión · Los datos se sincronizarán al recuperar internet
            {pendingCount > 0 && (
              <span className="ml-2 bg-black/20 text-black px-1.5 py-0.5 rounded">
                {pendingCount} pendiente{pendingCount !== 1 ? "s" : ""}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

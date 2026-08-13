"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function InstallBanner() {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [platform, setPlatform] = useState("");

  useEffect(() => {
    // Detect platform
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua)) setPlatform("ios");
    else if (/Android/.test(ua)) setPlatform("android");
    else setPlatform("other");

    // Listen for install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Also show after 10 seconds if not installed
    const timer = setTimeout(() => {
      if (!window.matchMedia("(display-mode: standalone)").matches) {
        setShow(true);
      }
    }, 10000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearTimeout(timer);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === "accepted") setShow(false);
      setDeferredPrompt(null);
    } else {
      // Show instructions based on platform
      setShow(false);
    }
  };

  const instructions = platform === "ios"
    ? "Toca el botón Compartir (📤) y luego 'Agregar a Inicio'"
    : platform === "android"
    ? "Toca los 3 puntos (⋮) y luego 'Instalar aplicación' o 'Agregar a pantalla principal'"
    : "Usa el menú de tu navegador para instalar esta app en tu escritorio";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-[70] bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 text-black px-4 py-3 text-center"
        >
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <p className="text-sm font-bold flex-1">
              📲 Instala esta app en tu teléfono para usarla sin internet
            </p>
            <div className="flex gap-2 shrink-0">
              <button onClick={handleInstall} className="bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer">
                {deferredPrompt ? "Instalar" : "¿Cómo?"}
              </button>
              <button onClick={() => setShow(false)} className="text-black/50 px-2 py-1.5 text-xs cursor-pointer">
                ✕
              </button>
            </div>
          </div>
          {!deferredPrompt && (
            <p className="text-xs text-black/70 mt-1">{instructions}</p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

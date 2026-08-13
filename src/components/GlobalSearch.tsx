"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useOfflineData } from "@/hooks/useOfflineData";

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: emergencias } = useOfflineData<any>("/api/emergencias");
  const { data: rescatistas } = useOfflineData<any>("/api/rescatistas");
  const { data: centros } = useOfflineData<any>("/api/centros-acopio");
  const { data: albergues } = useOfflineData<any>("/api/albergues");
  const { data: urgencias } = useOfflineData<any>("/api/urgencias");
  const { data: ciudades } = useOfflineData<any>("/api/ciudades-emergencia");

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 100); }, [open]);

  const results = !q ? [] : [
    ...(emergencias || []).filter((e: any) => e.descripcion?.toLowerCase().includes(q.toLowerCase()) || e.tipo?.toLowerCase().includes(q.toLowerCase())).map((e: any) => ({ type: "🚨 Emergencia", title: e.tipo, desc: e.descripcion, link: "/sos" })),
    ...(urgencias || []).filter((u: any) => u.descripcion?.toLowerCase().includes(q.toLowerCase()) || u.ciudad?.toLowerCase().includes(q.toLowerCase())).map((u: any) => ({ type: "🆘 Urgencia", title: u.ciudad, desc: u.descripcion, link: "/urgencias" })),
    ...(centros || []).filter((c: any) => c.nombre?.toLowerCase().includes(q.toLowerCase()) || c.direccion?.toLowerCase().includes(q.toLowerCase())).map((c: any) => ({ type: "📦 Centro Acopio", title: c.nombre, desc: c.direccion, link: "/centros-acopio" })),
    ...(rescatistas || []).filter((r: any) => r.nombre?.toLowerCase().includes(q.toLowerCase()) || r.tipo?.toLowerCase().includes(q.toLowerCase())).map((r: any) => ({ type: "🦺 Rescatista", title: r.nombre, desc: r.telefono, link: "/rescatistas" })),
    ...(albergues || []).filter((a: any) => a.ciudad?.toLowerCase().includes(q.toLowerCase()) || a.direccion?.toLowerCase().includes(q.toLowerCase())).map((a: any) => ({ type: "🏠 Albergue", title: a.ciudad, desc: a.direccion, link: "/albergues" })),
    ...(ciudades || []).filter((c: any) => c.ciudad?.toLowerCase().includes(q.toLowerCase())).map((c: any) => ({ type: "📞 Emergencia", title: c.ciudad, desc: `Bomberos: ${c.bomberos} | Policía: ${c.policia}`, link: "/emergencia" })),
  ].slice(0, 15);

  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <span className="hidden sm:inline">Buscar...</span>
        <kbd className="hidden sm:inline text-[9px] bg-white dark:bg-gray-700 px-1.5 py-0.5 rounded font-mono">Ctrl+K</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] flex items-start justify-center pt-[15vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <motion.div className="relative w-full max-w-lg mx-3 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden" initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -20, scale: 0.97 }} transition={{ duration: 0.2 }}>
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar emergencias, albergues, rescatistas..." className="flex-1 text-sm bg-transparent outline-none dark:text-white" />
                <kbd className="text-[10px] text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">ESC</kbd>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {q && results.length === 0 && <p className="text-sm text-gray-400 text-center py-8">Sin resultados para "{q}"</p>}
                {results.map((r, i) => (
                  <Link key={i} href={r.link} onClick={() => setOpen(false)} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 no-underline transition-colors">
                    <span className="text-lg shrink-0">{r.type.split(" ")[0]}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2"><span className="text-[10px] font-medium text-gray-400">{r.type.split(" ").slice(1).join(" ")}</span><span className="text-sm font-medium text-gray-900 dark:text-white truncate">{r.title}</span></div>
                      <p className="text-xs text-gray-500 truncate">{r.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700 text-[10px] text-gray-400 flex gap-3">
                <span>↑↓ Navegar</span><span>↵ Abrir</span><span>ESC Cerrar</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

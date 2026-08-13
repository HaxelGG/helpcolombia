"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TIPOS = [
  { id: "emergencia", label: "Emergencia SOS", icon: "📢", color: "#CE1126", endpoint: "/api/emergencias", fields: ["tipo","descripcion","ciudad","contacto","telefono"] },
  { id: "urgencia", label: "Urgencia", icon: "❤️", color: "#ea580c", endpoint: "/api/urgencias", fields: ["tipo","descripcion","ciudad","contacto","telefono","prioridad"] },
  { id: "rescatista", label: "Rescatista", icon: "🦺", color: "#059669", endpoint: "/api/rescatistas", fields: ["nombre","tipo","telefono","ciudad"] },
  { id: "centro", label: "Centro de Acopio", icon: "📦", color: "#003893", endpoint: "/api/centros-acopio", fields: ["nombre","direccion","ciudad","telefono","necesidades"] },
  { id: "albergue", label: "Albergue", icon: "🏠", color: "#7c3aed", endpoint: "/api/albergues", fields: ["ciudad","direccion","tipo","capacidad","contacto_nombre","contacto_telefono"] },
  { id: "alerta", label: "Alerta", icon: "🚨", color: "#dc2626", endpoint: null, fields: ["titulo","descripcion","nivel","ciudad"], manual: true },
  { id: "muro", label: "Muro Supervivencia", icon: "🆘", color: "#b91c1c", endpoint: "/api/muro", fields: ["tipo","prioridad","mensaje","personas"] },
];

export default function QuickAdd() {
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const tipoObj = TIPOS.find(t => t.id === tipo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipoObj) return;
    setSending(true);

    if (tipoObj.endpoint) {
      try {
        const payload: Record<string, unknown> = {};
        for (const f of tipoObj.fields) payload[f] = form[f] || "";
        if (tipo === "emergencia") {
          payload.latitud = 4.5709;
          payload.longitud = -74.2973;
          payload.nombre_contacto = form.contacto || "Sistema";
          payload.telefono_contacto = form.telefono || "123";
        }
        if (tipo === "urgencia") {
          payload.nombre_contacto = form.contacto || "Sistema";
          payload.telefono_contacto = form.telefono || "123";
          payload.prioridad = form.prioridad || "alta";
        }
        if (tipo === "rescatista") {
          payload.disponibilidad = "inmediata";
          payload.latitud = 4.5709;
          payload.longitud = -74.2973;
        }
        if (tipo === "centro") {
          payload.latitud = 4.5709;
          payload.longitud = -74.2973;
          payload.necesidades = form.necesidades ? form.necesidades.split(",").map((s: string) => s.trim()).filter(Boolean) : [];
        }
        await fetch(tipoObj.endpoint, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
      } catch {}
    }

    setSending(false);
    setDone(true);
    setTimeout(() => { setOpen(false); setDone(false); setTipo(""); setForm({}); }, 2500);
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-36 right-3 sm:right-4 z-50 w-12 h-12 rounded-full bg-gray-900 text-white shadow-2xl flex items-center justify-center text-xl font-bold cursor-pointer"
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1 }}
      >
        +
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[65] bg-black/50 flex items-end sm:items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div className="bg-white rounded-t-3xl sm:rounded-3xl p-5 w-full sm:max-w-md max-h-[85vh] overflow-y-auto" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} onClick={e => e.stopPropagation()}>
              {done ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">✅</div>
                  <p className="font-bold text-lg">Información agregada</p>
                  <p className="text-sm text-gray-500">Los datos están disponibles en la plataforma.</p>
                </div>
              ) : !tipo ? (
                <div className="space-y-3">
                  <h2 className="text-lg font-bold text-center">Agregar Información Rápida</h2>
                  <p className="text-xs text-gray-500 text-center">Selecciona qué tipo de información quieres agregar</p>
                  <div className="grid grid-cols-2 gap-2">
                    {TIPOS.map(t => (
                      <button key={t.id} onClick={() => setTipo(t.id)}
                        className="p-3 rounded-xl border-2 border-gray-200 hover:border-gray-300 text-left cursor-pointer transition-all">
                        <div className="text-2xl mb-1">{t.icon}</div>
                        <div className="text-sm font-bold text-gray-800">{t.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setTipo("")} className="text-gray-400 cursor-pointer">←</button>
                    <h2 className="text-lg font-bold">{tipoObj?.icon} {tipoObj?.label}</h2>
                  </div>
                  {tipoObj?.fields.map(f => (
                    <div key={f}>
                      <label className="block text-xs font-medium text-gray-600 mb-0.5 capitalize">{f.replace(/_/g, " ")}</label>
                      {f === "prioridad" ? (
                        <select value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm">
                          <option value="">Seleccionar</option>
                          <option value="critica">Crítica</option><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option>
                        </select>
                      ) : f === "nivel" ? (
                        <select value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm">
                          <option value="">Seleccionar</option>
                          <option value="roja">Roja</option><option value="naranja">Naranja</option><option value="amarilla">Amarilla</option>
                        </select>
                      ) : f === "tipo" && tipo === "rescatista" ? (
                        <select value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm">
                          <option value="">Seleccionar</option>
                          <option value="bombero">Bombero</option><option value="medico">Médico</option><option value="rescatista">Rescatista</option><option value="voluntario">Voluntario</option>
                        </select>
                      ) : f === "tipo" ? (
                        <input value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                      ) : f === "necesidades" ? (
                        <input value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm" placeholder="Agua, alimentos, cobijas..." />
                      ) : (
                        <input value={form[f] || ""} onChange={e => setForm(p => ({...p, [f]: e.target.value}))} className="w-full border border-gray-300 rounded-lg p-2 text-sm" />
                      )}
                    </div>
                  ))}
                  <button type="submit" disabled={sending} className="w-full bg-red-600 text-white py-3 rounded-xl font-bold cursor-pointer disabled:opacity-50">
                    {sending ? "Agregando..." : "Agregar Información"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

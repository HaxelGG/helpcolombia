"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";

interface Agregados {
  total_reportes: number;
  ciudades_afectadas: number;
  valor_estimado_total: number;
  por_ciudad: { ciudad: string; reportes: number }[];
  por_tipo: { tipo_bien: string; reportes: number }[];
  por_nivel: { nivel_dano: string; reportes: number }[];
}

const TIPOS_BIEN = [
  { value: "vivienda", label: "🏠 Vivienda", desc: "Casa o apartamento" },
  { value: "negocio", label: "🏪 Negocio", desc: "Local, tienda, taller" },
  { value: "vehiculo", label: "🚗 Vehículo", desc: "Carro, moto, camión" },
  { value: "cultivos_ganado", label: "🌾 Cultivos / Ganado", desc: "Pérdidas rurales" },
  { value: "enseres", label: "📦 Enseres", desc: "Muebles, electrodomésticos" },
  { value: "otro", label: "🔧 Otro bien", desc: "Cualquier otra pérdida" },
];

const NIVELES_DANO = [
  { value: "destruido_total", label: "🔴 DESTRUIDO TOTAL", desc: "No se puede recuperar" },
  { value: "destruido_parcial", label: "🟠 DESTRUIDO PARCIAL", desc: "Se puede reparar con inversión" },
  { value: "danos_menores", label: "🟡 DAÑOS MENORES", desc: "Grietas o daños reparables" },
];

const RANGOS_VALOR = [
  { value: "menos_1m", label: "Menos de $1M COP" },
  { value: "1m_5m", label: "$1M - $5M COP" },
  { value: "5m_20m", label: "$5M - $20M COP" },
  { value: "20m_50m", label: "$20M - $50M COP" },
  { value: "50m_100m", label: "$50M - $100M COP" },
  { value: "mas_100m", label: "Más de $100M COP" },
];

const CIUDADES = ["Pereira", "Cali", "Quibdó", "San José del Palmar", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla", "Otro"];

function formatCOP(valor: number): string {
  if (valor >= 1_000_000_000) return `$${(valor / 1_000_000_000).toFixed(1)}B COP`;
  if (valor >= 1_000_000) return `$${(valor / 1_000_000).toFixed(0)}M COP`;
  if (valor >= 1000) return `$${(valor / 1000).toFixed(0)}K COP`;
  return `$${valor} COP`;
}

export default function SondeoPage() {
  const [agregados, setAgregados] = useState<Agregados | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const [form, setForm] = useState({
    tipo_bien: "vivienda",
    nivel_dano: "destruido_total",
    rango_valor: "1m_5m",
    descripcion: "",
    ciudad: "Pereira",
    barrio: "",
    tiene_seguro: false,
    tipo_documento: "CC",
    numero_documento: "",
    contacto_nombre: "",
    contacto_telefono: "",
  });

  const [fotos, setFotos] = useState<File[]>([]);

  useEffect(() => {
    fetch("/api/sondeo?agregados=true")
      .then((r) => r.json())
      .then((json) => { if (json.data) setAgregados(json.data); })
      .catch(() => {});
  }, [enviado]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.descripcion.trim() && fotos.length === 0) return;
    setEnviando(true);

    const fd = new FormData();
    fd.append("tipo_bien", form.tipo_bien);
    fd.append("nivel_dano", form.nivel_dano);
    fd.append("rango_valor", form.rango_valor);
    if (form.descripcion) fd.append("descripcion", form.descripcion);
    fd.append("ciudad", form.ciudad);
    if (form.barrio) fd.append("barrio", form.barrio);
    fd.append("tiene_seguro", String(form.tiene_seguro));
    if (form.tipo_documento) fd.append("tipo_documento", form.tipo_documento);
    if (form.numero_documento) fd.append("numero_documento", form.numero_documento);
    if (form.contacto_nombre) fd.append("contacto_nombre", form.contacto_nombre);
    if (form.contacto_telefono) fd.append("contacto_telefono", form.contacto_telefono);
    for (const f of fotos) fd.append("fotos", f);

    try {
      await fetch("/api/sondeo", { method: "POST", body: fd });
      setEnviado(true);
      setShowForm(false);
      setFotos([]);
      setForm({ tipo_bien: "vivienda", nivel_dano: "destruido_total", rango_valor: "1m_5m", descripcion: "", ciudad: "Pereira", barrio: "", tiene_seguro: false, tipo_documento: "CC", numero_documento: "", contacto_nombre: "", contacto_telefono: "" });
      setTimeout(() => setEnviado(false), 6000);
    } catch {}
    setEnviando(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sondeo de Daños</h1>
          <p className="text-gray-500 text-xs">Cuantifica tus pérdidas materiales para que el gobierno priorice las ayudas</p>
        </div>
        <div className="flex gap-2">
          <WhatsAppShare text="📊 Colombia Responde está cuantificando los daños del terremoto. Si perdiste tu casa, negocio o bienes, repórtalo aquí: helpcolombia.site/sondeo" className="text-xs" />
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary text-xs">
            {showForm ? "Cancelar" : "+ Reportar Daño"}
          </button>
        </div>
      </div>

      {enviado && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-300 text-green-800 rounded-xl p-3 text-sm">
          ✅ Daño reportado. Gracias por ayudar a cuantificar la emergencia.
        </motion.div>
      )}

      {/* Stats públicas */}
      {agregados && (
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <div className="text-xl font-extrabold" style={{ color: "#CE1126" }}>{agregados.total_reportes}</div>
            <div className="text-[10px] text-gray-500 font-medium">Reportes de daño</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <div className="text-xl font-extrabold" style={{ color: "#003893" }}>{agregados.ciudades_afectadas}</div>
            <div className="text-[10px] text-gray-500 font-medium">Ciudades</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-center">
            <div className="text-lg font-extrabold" style={{ color: "#F4C430" }}>{formatCOP(agregados.valor_estimado_total)}</div>
            <div className="text-[10px] text-gray-500 font-medium">Daño estimado</div>
          </div>
        </div>
      )}

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <h2 className="font-bold text-gray-900 text-sm">Reportar Daño Material</h2>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">¿Qué se dañó? *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {TIPOS_BIEN.map((t) => (
                  <button key={t.value} type="button" onClick={() => setForm(f => ({ ...f, tipo_bien: t.value }))}
                    className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      form.tipo_bien === t.value ? "border-red-600 bg-red-50" : "border-gray-200 hover:border-gray-300"
                    }`}>
                    <div className="text-sm font-bold text-gray-900">{t.label}</div>
                    <div className="text-[10px] text-gray-500">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nivel del daño *</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {NIVELES_DANO.map((n) => (
                  <button key={n.value} type="button" onClick={() => setForm(f => ({ ...f, nivel_dano: n.value }))}
                    className={`p-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      form.nivel_dano === n.value ? "border-red-600 bg-red-50" : "border-gray-200 hover:border-gray-300"
                    }`}>
                    <div className="text-xs font-bold text-gray-900">{n.label}</div>
                    <div className="text-[10px] text-gray-500">{n.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Valor estimado del daño *</label>
              <select value={form.rango_valor} onChange={(e) => setForm(f => ({ ...f, rango_valor: e.target.value }))} className="input">
                {RANGOS_VALOR.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Ciudad *</label>
                <select value={form.ciudad} onChange={(e) => setForm(f => ({ ...f, ciudad: e.target.value }))} className="input" required>
                  {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-0.5">Barrio / Sector</label>
                <input value={form.barrio} onChange={(e) => setForm(f => ({ ...f, barrio: e.target.value }))} className="input" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Describe lo que perdiste</label>
              <textarea value={form.descripcion} onChange={(e) => setForm(f => ({ ...f, descripcion: e.target.value }))} rows={3}
                className="input" placeholder="Ej: Mi casa de 2 pisos colapsó completamente. Perdimos muebles, electrodomésticos y herramientas de trabajo..." />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-0.5">Fotos del daño (máx 3)</label>
              <input type="file" accept="image/*" multiple capture="environment" onChange={(e) => setFotos(Array.from(e.target.files || []).slice(0, 3))} className="input" />
              {fotos.length > 0 && <p className="text-[10px] text-gray-500 mt-1">{fotos.length} foto(s) seleccionada(s)</p>}
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={form.tiene_seguro} onChange={(e) => setForm(f => ({ ...f, tiene_seguro: e.target.checked }))} className="rounded" />
              Tengo seguro que cubre este daño
            </label>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-[10px] font-bold text-blue-800 mb-1.5">Para verificación gubernamental (opcional)</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-gray-600 mb-0.5">Tipo documento</label>
                  <select value={form.tipo_documento} onChange={(e) => setForm(f => ({ ...f, tipo_documento: e.target.value }))} className="input text-xs">
                    <option value="CC">Cédula</option>
                    <option value="TI">Tarjeta Identidad</option>
                    <option value="CE">Extranjería</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-600 mb-0.5">Número documento</label>
                  <input value={form.numero_documento} onChange={(e) => setForm(f => ({ ...f, numero_documento: e.target.value }))} className="input text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-600 mb-0.5">Teléfono</label>
                  <input type="tel" value={form.contacto_telefono} onChange={(e) => setForm(f => ({ ...f, contacto_telefono: e.target.value }))} className="input text-xs" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={enviando} className="btn btn-primary w-full">
              {enviando ? "Reportando..." : "Reportar Daño"}
            </button>
            <p className="text-[10px] text-gray-400 text-center">Tus datos ayudarán al gobierno a priorizar las ayudas económicas.</p>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Aggregated view for public */}
      {agregados && agregados.por_ciudad.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h3 className="font-bold text-sm text-gray-900 mb-3">📊 Daño por ciudad</h3>
          <div className="space-y-2">
            {agregados.por_ciudad.map((c) => {
              const max = Math.max(...agregados.por_ciudad.map(x => x.reportes));
              const pct = Math.round((c.reportes / max) * 100);
              return (
                <div key={c.ciudad}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="font-medium text-gray-700">{c.ciudad}</span>
                    <span className="text-gray-500">{c.reportes} reportes</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "#CE1126" }} />
                  </div>
                </div>
              );
            })}
          </div>

          <h3 className="font-bold text-sm text-gray-900 mt-4 mb-2">📋 Por tipo de bien</h3>
          <div className="flex flex-wrap gap-1.5">
            {agregados.por_tipo.map((t) => (
              <span key={t.tipo_bien} className="text-[11px] bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full font-medium">
                {TIPOS_BIEN.find(x => x.value === t.tipo_bien)?.label || t.tipo_bien}: {t.reportes}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

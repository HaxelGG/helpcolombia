"use client";
import { useState } from "react";
import WhatsAppShare from "@/components/WhatsAppShare";

const TIPOS_AYUDA = [
  { value: "abogado", label: "Necesito un Abogado", icon: "⚖️" },
  { value: "ingeniero", label: "Necesito Ingeniero / Arquitecto", icon: "🏗️" },
  { value: "medico", label: "Necesito Atención Médica", icon: "🩺" },
  { value: "funerario", label: "Necesito Servicio Funerario", icon: "⚰️" },
  { value: "bodega", label: "Necesito Bodega / Almacenamiento", icon: "📦" },
  { value: "mascotas", label: "Necesito Refugio para Mascotas", icon: "🐾" },
  { value: "alimentos", label: "Necesito Alimentos / Agua", icon: "🥫" },
  { value: "refugio", label: "Necesito Albergue / Refugio", icon: "🏠" },
  { value: "medicamentos", label: "Necesito Medicamentos", icon: "💊" },
  { value: "transporte", label: "Necesito Transporte / Evacuación", icon: "🚑" },
  { value: "otro", label: "Otro tipo de ayuda", icon: "🤝" },
];

const CIUDADES_A = ["Pereira", "Cali", "San José del Palmar", "Quibdó", "Manizales", "Armenia", "Otra"];

export default function AyudaPage() {
  const [tipo, setTipo] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipo || !ciudad || !nombre || !telefono) return;

    const tipoObj = TIPOS_AYUDA.find(t => t.value === tipo);
    const mensaje = `*NECESITO AYUDA URGENTE - Colombia Responde*%0A%0A👤 *Nombre:* ${nombre}%0A📞 *Teléfono:* ${telefono}%0A📍 *Ciudad:* ${ciudad}%0A🆘 *Necesito:* ${tipoObj?.label}%0A📝 *Descripción:* ${descripcion || 'No especificada'}%0A%0A_Enviado desde la app Colombia Responde_`;

    try {
      await fetch("/api/ayuda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, telefono, ciudad, tipo, descripcion }),
      });
    } catch {}

    window.open(`https://wa.me/?text=${mensaje}`, "_blank");
    setEnviado(true);
    setTimeout(() => {
      setEnviado(false);
      setTipo(""); setCiudad(""); setNombre(""); setTelefono(""); setDescripcion("");
    }, 3000);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Necesito Ayuda</h1>
        <p className="text-gray-500 text-xs">Solicita ayuda urgente: abogados, ingenieros, medicos, alimentos, refugio</p>
      </div>

      <div className="bg-red-50 border border-red-300 rounded-xl p-4">
        <p className="text-xs text-red-900">
          ⚠️ Si estás en peligro inmediato, llama al <strong>123</strong>. Esta sección es para solicitar ayuda profesional, alimentos, refugio u otros servicios.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-3">
        <h2 className="font-bold text-gray-900">Solicitar Ayuda</h2>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">¿Qué tipo de ayuda necesitas?</label>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-1.5">
            {TIPOS_AYUDA.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTipo(t.value)}
                className={`flex items-center gap-1.5 p-2 rounded-lg border-2 text-[11px] sm:text-xs font-medium transition-all cursor-pointer ${
                  tipo === t.value
                    ? "border-red-600 bg-red-50 text-red-800"
                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                <span className="text-base shrink-0">{t.icon}</span>
                {t.label.split(" ").slice(1).join(" ")}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nombre completo *</label>
            <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} className="input" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Teléfono / WhatsApp *</label>
            <input type="tel" value={telefono} onChange={e => setTelefono(e.target.value)} className="input" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Ciudad *</label>
            <select value={ciudad} onChange={e => setCiudad(e.target.value)} className="input" required>
              <option value="">Selecciona ciudad</option>
              {CIUDADES_A.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descripción (opcional)</label>
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} className="input" rows={2} placeholder="Describe tu situación, ubicación, urgencia..." />
          </div>
        </div>

        <button
          type="submit"
          disabled={!tipo || !ciudad || !nombre || !telefono || enviado}
          className="btn btn-primary w-full py-3 rounded-xl font-bold"
        >
          {enviado ? "✅ Solicitud guardada en la plataforma y lista para compartir por WhatsApp" : "Solicitar Ayuda Urgente"}
        </button>
        <p className="text-[10px] text-gray-400 text-center">Al enviar se abrirá WhatsApp para que puedas coordinar directamente la ayuda.</p>
      </form>
    </div>
  );
}

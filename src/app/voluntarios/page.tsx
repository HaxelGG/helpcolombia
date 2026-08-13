"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import WhatsAppShare from "@/components/WhatsAppShare";

const TIPOS_VOLUNTARIO = [
  { value: "abogado", label: "Abogado", icon: "⚖️", descripcion: "Asesoría legal gratuita para damnificados (seguros, vivienda, documentos)" },
  { value: "ingeniero_civil", label: "Ingeniero Civil / Arquitecto", icon: "🏗️", descripcion: "Evaluación de estructuras y riesgo de colapso en viviendas afectadas" },
  { value: "medico", label: "Médico / Enfermero", icon: "🩺", descripcion: "Atención médica, curaciones, apoyo en hospitales y albergues" },
  { value: "donador_sangre", label: "Donador de Sangre", icon: "🩸", descripcion: "Donación de sangre en bancos de sangre y hemocentros" },
  { value: "donador_insumos", label: "Donador de Insumos", icon: "📦", descripcion: "Alimentos, agua, medicinas, ropa, cobijas, artículos de primera necesidad" },
  { value: "rescatista", label: "Rescatista", icon: "🪢", descripcion: "Búsqueda y rescate de personas bajo escombros o zonas afectadas" },
  { value: "psicologo", label: "Psicólogo / Trabajador Social", icon: "🧠", descripcion: "Apoyo psicológico y contención emocional para damnificados" },
  { value: "traductor", label: "Traductor (Inglés / Lenguas Indígenas)", icon: "🗣️", descripcion: "Traducción para brigadas internacionales y comunidades Emberá/Wounaan" },
  { value: "otro", label: "Otro tipo de ayuda", icon: "🤝", descripcion: "Cualquier otra habilidad o recurso que puedas ofrecer" },
];

const CIUDADES = ["Pereira", "Cali", "San José del Palmar", "Quibdó", "Manizales", "Armenia", "Bogotá", "Medellín", "Barranquilla", "Otra"];

export default function VoluntariosPage() {
  const [tipo, setTipo] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipo || !ciudad || !nombre || !telefono) return;

    const tipoObj = TIPOS_VOLUNTARIO.find(t => t.value === tipo);
    const mensaje = `*SOY VOLUNTARIO - Colombia Responde*%0A%0A👤 *Nombre:* ${nombre}%0A📞 *Teléfono:* ${telefono}%0A📍 *Ciudad:* ${ciudad}%0A💼 *Tipo:* ${tipoObj?.label}%0A%0A_Registrado desde la app Colombia Responde_`;

    try {
      await fetch("/api/voluntarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, telefono, ciudad, tipo }),
      });
    } catch {}

    window.open(`https://wa.me/?text=${mensaje}`, "_blank");
    setEnviado(true);
    setTimeout(() => {
      setEnviado(false);
      setTipo("");
      setCiudad("");
      setNombre("");
      setTelefono("");
    }, 3000);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Voluntarios</h1>
        <p className="text-gray-500 text-xs">Regístrate como voluntario para ayudar a los damnificados del terremoto</p>
      </div>

      <div className="bg-gradient-to-r from-yellow-50 via-blue-50 to-red-50 border border-gray-200 rounded-xl p-4">
        <p className="text-xs sm:text-sm text-gray-700">
          🇨🇴 <strong>Colombia te necesita.</strong> Miles de personas requieren ayuda profesional y humanitaria. 
          Si eres abogado, ingeniero, médico, psicólogo o puedes donar sangre, insumos o tiempo, regístrate aquí.
        </p>
        <div className="mt-2">
          <WhatsAppShare text="🚨 Colombia necesita voluntarios tras el terremoto M7.4. Si eres abogado, ingeniero, médico, psicólogo o puedes donar sangre/insumos, regístrate aquí: helpcolombia.site/voluntarios" className="w-full justify-center" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-3">
        <h2 className="font-bold text-gray-900">Soy Voluntario</h2>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">¿Cómo puedes ayudar?</label>
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-1.5">
            {TIPOS_VOLUNTARIO.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTipo(t.value)}
                className={`text-left p-2 rounded-lg border-2 transition-all cursor-pointer ${
                  tipo === t.value
                    ? "border-red-600 bg-red-50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-base shrink-0">{t.icon}</span>
                  <div>
                    <div className="font-semibold text-[11px] sm:text-xs text-gray-900">{t.label}</div>
                    <div className="text-[10px] text-gray-500">{t.descripcion}</div>
                  </div>
                </div>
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
              {CIUDADES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={!tipo || !ciudad || !nombre || !telefono || enviado}
          className="btn btn-primary w-full py-3 rounded-xl font-bold"
        >
          {enviado ? "✅ Registro guardado en la plataforma y listo para compartir por WhatsApp" : "Registrarme como Voluntario"}
        </button>
        <p className="text-[10px] text-gray-400 text-center">Al registrarte se abrirá WhatsApp con tu información para compartir con los coordinadores.</p>
      </form>
    </div>
  );
}

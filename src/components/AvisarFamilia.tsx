"use client";

import { useState } from "react";

export default function AvisarFamilia({
  nombre = "",
  lat,
  lng,
  mensaje = "",
}: {
  nombre?: string;
  lat?: number | null;
  lng?: number | null;
  mensaje?: string;
}) {
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [enviado, setEnviado] = useState("");

  const enviarSMS = () => {
    if (!telefono.trim()) { setEnviado("Escribe el número de tu familiar"); return; }
    const ubicacion = lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : "Ubicación no disponible";
    const texto = `SOY ${nombre || "YO"}. ESTOY A SALVO (o reportando emergencia). Mi situación: ${mensaje || "Sin detalles"}. Mi ubicación: ${ubicacion}. Enviado desde Colombia Responde.`;
    window.open(`sms:${telefono.trim()}?body=${encodeURIComponent(texto)}`, "_blank");
    setEnviado("SMS abierto con el mensaje. Solo presiona ENVIAR.");
  };

  const enviarCorreo = () => {
    if (!correo.trim()) { setEnviado("Escribe el correo de tu familiar"); return; }
    const ubicacion = lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : "Ubicación no disponible";
    const subject = encodeURIComponent(`Soy ${nombre || "tu familiar"} - Emergencia Terremoto Colombia`);
    const body = encodeURIComponent(`Hola,\n\nTe escribo desde la zona del terremoto. Estoy a salvo (o reportando mi situación).\n\nSituación: ${mensaje || "Sin detalles"}\nUbicación: ${ubicacion}\n\nEnviado desde Colombia Responde (helpcolombia.site)`);
    window.open(`mailto:${correo.trim()}?subject=${subject}&body=${body}`, "_blank");
    setEnviado("Correo abierto con el mensaje. Solo presiona ENVIAR.");
  };

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">💚</span>
        <div>
          <h3 className="font-bold text-sm text-emerald-900">Avisar a mi familia</h3>
          <p className="text-[10px] text-emerald-700">Tu familia sabrá que estás bien aunque no tengas internet</p>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <label className="block text-[10px] font-medium text-gray-600 mb-0.5">📱 Teléfono de un familiar (SMS)</label>
          <div className="flex gap-1.5">
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 3001234567"
              className="input text-sm py-2"
            />
            <button onClick={enviarSMS} className="btn btn-primary text-xs shrink-0 px-3">
              Enviar SMS
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium text-gray-600 mb-0.5">📧 Correo de un familiar</label>
          <div className="flex gap-1.5">
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="Ej: familia@gmail.com"
              className="input text-sm py-2"
            />
            <button onClick={enviarCorreo} className="btn btn-primary text-xs shrink-0 px-3">
              Enviar Email
            </button>
          </div>
        </div>
      </div>

      {enviado && (
        <div className="bg-emerald-100 border border-emerald-300 rounded-xl p-2 text-[11px] text-emerald-800 font-medium">
          {enviado}
        </div>
      )}

      <p className="text-[10px] text-emerald-600">
        💡 El SMS funciona con solo señal celular (sin datos/internet). El correo se envía cuando recuperes conexión.
      </p>
    </div>
  );
}

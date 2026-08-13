"use client";
import { useState, useEffect, useRef } from "react";
import { enqueueMessage } from "@/lib/sync-manager";

export default function QRScanner() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState("");
  const [relayed, setRelayed] = useState(0);

  const scanQR = async () => {
    if ("BarcodeDetector" in window) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setScanning(true);
        alert("Apunta la cámara al código QR de emergencia. O pega el texto del QR aquí.");
      } catch {
        setScanning(true);
      }
    } else {
      setScanning(true);
    }
  };

  const handlePasteRelay = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const data = JSON.parse(text);
      if (data.v && data.client_id && data.tipo) {
        await enqueueMessage({
          id: data.client_id + "-relay-" + Date.now(),
          client_id: data.client_id,
          endpoint: "/api/muro",
          payload: {
            client_id: data.client_id,
            tipo: data.tipo,
            prioridad: data.prioridad || "alta",
            mensaje: data.mensaje || "Retransmitido por QR Relay",
            latitud: data.lat,
            longitud: data.lng,
            personas_count: data.personas ? parseInt(data.personas) : null,
            heridos_count: data.heridos ? parseInt(data.heridos) : null,
            relayed_by: "qr-mesh",
          },
          status: "queued",
          attempts: 0,
          last_attempt: 0,
          created: Date.now(),
        });
        setRelayed(p => p + 1);
        setResult("✅ Mensaje retransmitido exitosamente. Se sincronizará cuando haya internet.");
        setScanning(false);
      }
    } catch {
      setResult("❌ No se pudo leer el QR. Asegúrate de tener texto de emergencia copiado.");
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🔗</span>
        <div>
          <h3 className="font-bold text-sm text-gray-900">QR Relay</h3>
          <p className="text-[10px] text-gray-500">Retransmite mensajes de emergencia entre dispositivos</p>
        </div>
      </div>

      {!scanning ? (
        <div className="flex gap-2">
          <button onClick={scanQR} className="flex-1 bg-purple-600 text-white py-2 rounded-xl text-xs font-bold cursor-pointer">
            📷 Escanear QR
          </button>
          <button onClick={handlePasteRelay} className="flex-1 bg-gray-900 text-white py-2 rounded-xl text-xs font-bold cursor-pointer">
            📋 Pegar y Retransmitir
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-gray-600">Pega el texto del QR de emergencia aquí para retransmitir:</p>
          <button onClick={handlePasteRelay} className="w-full bg-green-600 text-white py-3 rounded-xl text-sm font-bold cursor-pointer">
            📋 Retransmitir desde Portapapeles
          </button>
          <button onClick={() => setScanning(false)} className="w-full text-xs text-gray-400 cursor-pointer">
            Cancelar
          </button>
        </div>
      )}

      {result && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-2 text-xs text-green-800">{result}</div>
      )}
      {relayed > 0 && (
        <p className="text-[10px] text-purple-600 font-medium">{relayed} mensajes retransmitidos en esta sesión</p>
      )}
    </div>
  );
}

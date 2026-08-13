"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function generateQRDataUri(data: string, size: number = 200): string {
  const encoded = encodeURIComponent(data);
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encoded}`;
}

function generateEmergencyPayload(data: {
  tipo: string; prioridad: string; mensaje: string; lat: number | null; lng: number | null;
  personas: string; heridos: string; clientId: string;
}) {
  return JSON.stringify({
    v: 1,
    client_id: data.clientId,
    tipo: data.tipo,
    prioridad: data.prioridad,
    mensaje: data.mensaje,
    lat: data.lat,
    lng: data.lng,
    personas: data.personas,
    heridos: data.heridos,
    ts: Date.now(),
    device: navigator.userAgent.slice(0, 50),
  });
}

export default function QRRelay({ data, onClose }: { data: any; onClose: () => void }) {
  const payload = generateEmergencyPayload(data);
  const qrUrl = generateQRDataUri(payload, 280);
  const [scanned, setScanned] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-[70] bg-black/80 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
        <div className="text-4xl">📱➡️📱</div>
        <h2 className="text-xl font-bold text-gray-900">QR de Emergencia</h2>
        <p className="text-sm text-gray-600">Otra persona puede escanear este código y llevar tu mensaje a una zona con internet.</p>
        
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-3 inline-block">
          <img src={qrUrl} alt="QR de emergencia" className="w-[200px] h-[200px]" />
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1 text-left">
          <p className="font-bold">ℹ️ Cómo funciona:</p>
          <p>1. Muestra este QR a otra persona</p>
          <p>2. Ella lo escanea con su cámara</p>
          <p>3. Al llegar a una zona con internet, los datos se envían automáticamente</p>
        </div>

        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold cursor-pointer">
            Cerrar
          </button>
        </div>
      </div>
    </motion.div>
  );
}

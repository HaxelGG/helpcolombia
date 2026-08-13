"use client";

import dynamic from "next/dynamic";

const MapaCrisis = dynamic(() => import("@/components/MapaCrisis"), { ssr: false });

export default function MapaPage() {
  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Mapa de Crisis</h1>
        <p className="text-gray-500 text-xs mt-0.5">Visualización geoespacial de emergencias, rescatistas y centros de acopio</p>
      </div>
      <MapaCrisis />
    </div>
  );
}

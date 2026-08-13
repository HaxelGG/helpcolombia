"use client";

export default function EmergencyBar() {
  return (
    <div className="bg-red-600 text-white text-center py-1.5 px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-3 flex-wrap">
      <a href="tel:123" className="text-white no-underline hover:underline flex items-center gap-1">
        <span className="animate-pulse">🔴</span> LÍNEA NACIONAL DE EMERGENCIA: 123
      </a>
      <span className="hidden sm:inline text-white/80">|</span>
      <span className="hidden sm:inline text-white/80 text-[11px]">
        Bomberos <a href="tel:119" className="text-white font-bold hover:underline">119</a> · 
        Cruz Roja <a href="tel:132" className="text-white font-bold hover:underline">132</a> · 
        Policía <a href="tel:112" className="text-white font-bold hover:underline">112</a>
      </span>
    </div>
  );
}

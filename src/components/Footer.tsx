import BanderaColombia from "@/components/BanderaColombia";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-4 sm:py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <BanderaColombia className="w-5 h-3.5 rounded-sm" />
          <span className="text-white text-sm font-semibold">Colombia Responde</span>
        </div>
        <p className="text-xs">Plataforma de respuesta post-terremoto</p>
        <p className="text-xs mt-1">
          Línea de emergencia: <strong className="text-white">123</strong>
          {" · "}
          <span className="hidden sm:inline">Bomberos: <strong className="text-white">119</strong>{" · "}</span>
          Policía: <strong className="text-white">112</strong>
        </p>
      </div>
    </footer>
  );
}

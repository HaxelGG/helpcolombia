export default function ApiDocs() {
  const endpoints = [
    { method: "GET", path: "/api/emergencias", desc: "Todas las emergencias (filtro: ?estado=pendiente&tipo=persona_atrapada)" },
    { method: "POST", path: "/api/emergencias", desc: "Crear emergencia {tipo, descripcion, latitud, longitud, nombre_contacto, telefono_contacto}" },
    { method: "GET", path: "/api/rescatistas", desc: "Rescatistas (filtro: ?tipo=bombero)" },
    { method: "GET", path: "/api/centros-acopio", desc: "Centros de acopio" },
    { method: "GET", path: "/api/albergues", desc: "Albergues (filtro: ?ciudad=Pereira)" },
    { method: "GET", path: "/api/urgencias", desc: "Urgencias (filtro: ?prioridad=critica)" },
    { method: "GET", path: "/api/alertas", desc: "Alertas activas" },
    { method: "GET", path: "/api/ciudades-emergencia", desc: "Números de emergencia por ciudad" },
    { method: "GET", path: "/api/muro", desc: "Muro de Supervivencia (filtro: ?tipo=atrapado&prioridad=critica)" },
    { method: "POST", path: "/api/muro", desc: "Publicar en el Muro {tipo, prioridad, mensaje, latitud, longitud, client_id}" },
    { method: "GET", path: "/api/stats", desc: "Estadísticas generales" },
    { method: "GET", path: "/api/news", desc: "Noticias procesadas" },
    { method: "GET", path: "/api/export", desc: "Exportar reporte HTML" },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Pública · Colombia Responde</h1>
        <p className="text-gray-500 text-sm mt-1">Endpoints disponibles para desarrolladores, entidades gubernamentales y sistemas externos. Todos los endpoints son públicos (read-only para GET, POST requiere validación). Formato de respuesta: <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{`{"data": [...]}`}</code></p>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm">
        <strong className="text-blue-800">📡 Base URL:</strong> <code className="bg-white px-2 py-0.5 rounded text-xs">https://helpcolombia.site</code>
      </div>
      <div className="space-y-2">
        {endpoints.map(e => (
          <div key={e.path} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${e.method === "GET" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}`}>{e.method}</span>
              <code className="text-sm font-mono text-gray-800">{e.path}</code>
            </div>
            <p className="text-xs text-gray-500">{e.desc}</p>
          </div>
        ))}
      </div>
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-600 space-y-2">
        <p><strong>Rate Limit:</strong> 100 requests/min por IP</p>
        <p><strong>CORS:</strong> Permitido desde cualquier origen</p>
        <p><strong>Formato:</strong> JSON</p>
        <p><strong>Licencia:</strong> Datos abiertos para uso humanitario</p>
      </div>
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import type { CentroAcopio } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";

const CIUDADES_RECONOCIDAS = [
  "San José del Palmar",
  "Manizales",
  "Pereira",
  "Cali",
  "Quibdó",
  "Bogotá",
  "Medellín",
];

function parseCityFromDireccion(direccion: string): string {
  const lower = direccion.toLowerCase();
  for (const ciudad of CIUDADES_RECONOCIDAS) {
    if (lower.includes(ciudad.toLowerCase())) {
      return ciudad;
    }
  }
  return "Otras ciudades";
}

const CIUDAD_ORDER: Record<string, number> = {
  "Pereira": 0,
  "Cali": 1,
  "San José del Palmar": 2,
  "Quibdó": 3,
  "Bogotá": 4,
  "Medellín": 5,
  "Manizales": 6,
};

function sortCities(a: string, b: string): number {
  const orderA = CIUDAD_ORDER[a] ?? 999;
  const orderB = CIUDAD_ORDER[b] ?? 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.localeCompare(b);
}

export default function CentrosAcopioPage() {
  const [refresh, setRefresh] = useState(0);
  const { data: centros, loading, mutate } = useOfflineData<CentroAcopio>(`/api/centros-acopio?_r=${refresh}`);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    direccion: "",
    latitud: "4.5709",
    longitud: "-74.2973",
    telefono: "",
    horario: "",
    necesidades: "",
    capacidad: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const necesidadesArr = form.necesidades.split(",").map((s) => s.trim()).filter(Boolean);
    const res = await mutate("POST", {
      ...form,
      latitud: parseFloat(form.latitud),
      longitud: parseFloat(form.longitud),
      necesidades: necesidadesArr,
    });
    if (res && !("ok" in res)) {
      setSuccess(true);
      setShowForm(false);
      setForm({ nombre: "", direccion: "", latitud: "4.5709", longitud: "-74.2973", telefono: "", horario: "", necesidades: "", capacidad: "" });
      setRefresh((r) => r + 1);
    } else if (res && "offline" in res) {
      setSuccess(true);
      setShowForm(false);
      setForm({ nombre: "", direccion: "", latitud: "4.5709", longitud: "-74.2973", telefono: "", horario: "", necesidades: "", capacidad: "" });
    }
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 5000);
  };

  const groupedByCity = useMemo(() => {
    const groups: Record<string, CentroAcopio[]> = {};
    for (const c of centros) {
      const ciudad = parseCityFromDireccion(c.direccion);
      if (!groups[ciudad]) groups[ciudad] = [];
      groups[ciudad].push(c);
    }
    return groups;
  }, [centros]);

  const orderedCities = useMemo(
    () => Object.keys(groupedByCity).sort(sortCities),
    [groupedByCity]
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Centros de Acopio</h1>
          <p className="text-gray-500 text-xs">Puntos de recolección de ayudas y donaciones</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn text-sm text-white"
          style={{ background: "#2563eb" }}
        >
          {showForm ? "Cancelar" : "Registrar Centro"}
        </button>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-300 text-green-800 rounded-lg p-3 text-xs">
          Centro de acopio registrado exitosamente.
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3">
          <h2 className="font-bold text-gray-900 text-sm">Nuevo Centro de Acopio</h2>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nombre del centro</label>
            <input type="text" value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} className="input" required />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Dirección</label>
            <input type="text" value={form.direccion} onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))} className="input" required />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Latitud</label>
              <input type="number" step="any" value={form.latitud} onChange={(e) => setForm((f) => ({ ...f, latitud: e.target.value }))} className="input" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Longitud</label>
              <input type="number" step="any" value={form.longitud} onChange={(e) => setForm((f) => ({ ...f, longitud: e.target.value }))} className="input" required />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Teléfono</label>
              <input type="tel" value={form.telefono} onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Horario</label>
              <input type="text" value={form.horario} onChange={(e) => setForm((f) => ({ ...f, horario: e.target.value }))} className="input" placeholder="Ej: 8:00 AM - 6:00 PM" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Capacidad</label>
            <input type="text" value={form.capacidad} onChange={(e) => setForm((f) => ({ ...f, capacidad: e.target.value }))} className="input" placeholder="Ej: 500 personas, 10 toneladas" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Necesidades (separadas por coma)</label>
            <input type="text" value={form.necesidades} onChange={(e) => setForm((f) => ({ ...f, necesidades: e.target.value }))} className="input" placeholder="Agua, frazadas, medicinas, alimentos no perecederos..." />
          </div>

          <button type="submit" disabled={submitting} className="btn w-full py-3 rounded-lg font-bold text-white text-sm" style={{ background: "#2563eb" }}>
            {submitting ? "Registrando..." : "Registrar Centro de Acopio"}
          </button>
        </form>
      )}

      {loading && <div className="text-center text-gray-500 p-4 text-xs">Cargando...</div>}
      {!loading && centros.length === 0 && (
        <div className="text-center text-gray-500 p-4 text-xs">No hay centros de acopio registrados</div>
      )}
      {!loading && (
        <div className="space-y-6">
          {orderedCities.map((ciudad) => (
            <div key={ciudad}>
              <h3 className="font-bold text-gray-800 pb-1 mb-2 text-sm border-b-2" style={{ borderColor: "#059669" }}>
                📍 {ciudad} ({groupedByCity[ciudad].length} centros)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {groupedByCity[ciudad].map((c) => (
                  <div key={c.id} className="card">
                    <h3 className="font-bold text-gray-900 text-sm">{c.nombre}</h3>
                    <p className="text-[13px] text-gray-500 mt-1">{c.direccion}</p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] sm:text-xs">
                      {c.telefono && <div><span className="font-medium">Tel:</span> {c.telefono}</div>}
                      {c.horario && <div><span className="font-medium">Horario:</span> {c.horario}</div>}
                      {c.capacidad && <div><span className="font-medium">Capacidad:</span> {c.capacidad}</div>}
                      <div><span className="font-medium">Coords:</span> {c.latitud.toFixed(4)}, {c.longitud.toFixed(4)}</div>
                    </div>
                    {c.necesidades && (
                      <div className="mt-2">
                        <span className="text-[10px] sm:text-xs font-medium text-gray-700">Necesidades:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {(() => {
                            try {
                              const parsed = JSON.parse(c.necesidades);
                              if (Array.isArray(parsed)) return parsed.map((n: string, i: number) => (
                                <span key={i} className="badge bg-amber-100 text-amber-800">{n}</span>
                              ));
                            } catch {}
                            return c.necesidades.split(",").filter(Boolean).map((n: string, i: number) => (
                              <span key={i} className="badge bg-amber-100 text-amber-800">{n.trim()}</span>
                            ));
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

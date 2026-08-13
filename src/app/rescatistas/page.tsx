"use client";

import { useState, useMemo } from "react";
import type { Rescatista, TiposRescatista } from "@/types";
import { useOfflineData } from "@/hooks/useOfflineData";

const tiposRescatista: { value: TiposRescatista; label: string }[] = [
  { value: "bombero", label: "Bombero" },
  { value: "medico", label: "Médico" },
  { value: "enfermero", label: "Enfermero" },
  { value: "rescatista", label: "Rescatista Profesional" },
  { value: "voluntario", label: "Voluntario" },
  { value: "otro", label: "Otro" },
];

const disponibilidadOpciones = [
  { value: "inmediata", label: "Disponible Ahora" },
  { value: "horas", label: "En las próximas horas" },
  { value: "dias", label: "En los próximos días" },
];

const CIUDADES_RECONOCIDAS = [
  "San José del Palmar",
  "Pereira",
  "Cali",
  "Quibdó",
];

function parseCityFromName(nombre: string): string {
  const lower = nombre.toLowerCase();
  for (const ciudad of CIUDADES_RECONOCIDAS) {
    if (lower.includes(ciudad.toLowerCase())) {
      return ciudad;
    }
  }
  return "Nacional";
}

const CIUDAD_ORDER: Record<string, number> = {
  "Pereira": 0,
  "Cali": 1,
  "San José del Palmar": 2,
  "Quibdó": 3,
  "Nacional": 4,
};

function sortCities(a: string, b: string): number {
  const orderA = CIUDAD_ORDER[a] ?? 999;
  const orderB = CIUDAD_ORDER[b] ?? 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.localeCompare(b);
}

export default function RescatistasPage() {
  const [refresh, setRefresh] = useState(0);
  const { data: rescatistas, loading, mutate } = useOfflineData<Rescatista>(`/api/rescatistas?_r=${refresh}`);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    tipo: "voluntario",
    telefono: "",
    email: "",
    disponibilidad: "inmediata",
    latitud: "",
    longitud: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await mutate("POST", {
      ...form,
      latitud: form.latitud ? parseFloat(form.latitud) : null,
      longitud: form.longitud ? parseFloat(form.longitud) : null,
    });
    if (res && !("ok" in res)) {
      setSuccess(true);
      setShowForm(false);
      setForm({ nombre: "", tipo: "voluntario", telefono: "", email: "", disponibilidad: "inmediata", latitud: "", longitud: "" });
      setRefresh((r) => r + 1);
    } else if (res && "offline" in res) {
      setSuccess(true);
      setShowForm(false);
      setForm({ nombre: "", tipo: "voluntario", telefono: "", email: "", disponibilidad: "inmediata", latitud: "", longitud: "" });
    }
    setSubmitting(false);
    setTimeout(() => setSuccess(false), 5000);
  };

  const tipoIcono: Record<string, string> = {
    bombero: "🚒",
    medico: "🩺",
    enfermero: "💉",
    rescatista: "🪢",
    voluntario: "🤝",
    otro: "🦺",
  };

  const groupedByCity = useMemo(() => {
    const groups: Record<string, Rescatista[]> = {};
    for (const r of rescatistas) {
      const ciudad = parseCityFromName(r.nombre);
      if (!groups[ciudad]) groups[ciudad] = [];
      groups[ciudad].push(r);
    }
    return groups;
  }, [rescatistas]);

  const orderedCities = useMemo(
    () => Object.keys(groupedByCity).sort(sortCities),
    [groupedByCity]
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Rescatistas y Voluntarios</h1>
          <p className="text-gray-500 text-xs">Registro y coordinación de personal de rescate</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn text-sm text-white"
          style={{ background: "#059669" }}
        >
          {showForm ? "Cancelar" : "Registrarme"}
        </button>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-300 text-green-800 rounded-lg p-3 text-xs">
          Registro exitoso. Gracias por tu disposición a ayudar.
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3">
          <h2 className="font-bold text-gray-900 text-sm">Registro de Rescatista / Voluntario</h2>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nombre completo</label>
            <input type="text" value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} className="input" required />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))} className="input" required>
                {tiposRescatista.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Teléfono</label>
              <input type="tel" value={form.telefono} onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))} className="input" required />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email (opcional)</label>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Disponibilidad</label>
              <select value={form.disponibilidad} onChange={(e) => setForm((f) => ({ ...f, disponibilidad: e.target.value }))} className="input">
                {disponibilidadOpciones.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Latitud (opcional)</label>
              <input type="number" step="any" value={form.latitud} onChange={(e) => setForm((f) => ({ ...f, latitud: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Longitud (opcional)</label>
              <input type="number" step="any" value={form.longitud} onChange={(e) => setForm((f) => ({ ...f, longitud: e.target.value }))} className="input" />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn w-full py-3 rounded-lg font-bold text-white" style={{ background: "#059669" }}>
            {submitting ? "Registrando..." : "Registrarme como Rescatista"}
          </button>
        </form>
      )}

      {loading && <div className="text-center text-gray-500 p-4 text-xs">Cargando...</div>}
      {!loading && rescatistas.length === 0 && (
        <div className="text-center text-gray-500 p-4 text-xs">No hay rescatistas registrados</div>
      )}
      {!loading && (
        <div className="space-y-6">
          {orderedCities.map((ciudad) => (
            <div key={ciudad}>
              <h3 className="font-bold text-gray-800 pb-1 mb-2 text-sm border-b-2" style={{ borderColor: "#003893" }}>
                📍 {ciudad} ({groupedByCity[ciudad].length} rescatistas)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                {groupedByCity[ciudad].map((r) => (
                  <div key={r.id} className="card">
                    <div className="flex items-start gap-2">
                      <span className="text-xl shrink-0">{tipoIcono[r.tipo] || "🦺"}</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 truncate text-sm">{r.nombre}</h3>
                        <span className="badge bg-green-100 text-green-800 font-medium">{r.tipo}</span>
                        <div className="mt-1.5 space-y-0.5 text-[10px] sm:text-xs text-gray-500">
                          <p>Tel: {r.telefono}</p>
                          {r.email && <p>Email: {r.email}</p>}
                          {r.disponibilidad && <p>Disponibilidad: {r.disponibilidad.replace(/_/g, " ")}</p>}
                        </div>
                      </div>
                    </div>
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

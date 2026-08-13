export interface Emergencia {
  id: string;
  tipo: string;
  descripcion: string;
  nombre_contacto: string;
  telefono_contacto: string;
  latitud: number;
  longitud: number;
  direccion: string | null;
  ciudad?: string | null;
  estado: string;
  foto_url: string | null;
  fuente?: string | null;
  verificado_por?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Rescatista {
  id: string;
  nombre: string;
  tipo: string;
  telefono: string;
  email: string | null;
  disponibilidad: string | null;
  latitud: number | null;
  longitud: number | null;
  estado: string;
  created_at: string;
}

export interface CentroAcopio {
  id: string;
  nombre: string;
  direccion: string;
  latitud: number;
  longitud: number;
  telefono: string | null;
  horario: string | null;
  necesidades: string | null;
  capacidad: string | null;
  estado: string;
  created_at: string;
}

export interface Subsidio {
  id: string;
  nombre_solicitante: string;
  tipo_documento: string;
  numero_documento: string;
  telefono: string;
  email: string | null;
  direccion_vivienda: string;
  latitud_vivienda: number | null;
  longitud_vivienda: number | null;
  municipio: string;
  departamento: string;
  tipo_vivienda: string | null;
  estado_vivienda: string;
  num_habitantes: number | null;
  num_familiares_fallecidos: number;
  detalle_fallecidos: string | null;
  ingresos_mensuales: number | null;
  es_cabeza_familia: number;
  tiene_discapacidad: number;
  fotos: string | null;
  documentos: string | null;
  estado: string;
  notas_internas: string | null;
  created_at: string;
  updated_at: string;
}

export interface Urgencia {
  id: string;
  tipo: string;
  descripcion: string;
  nombre_contacto: string;
  telefono_contacto: string;
  latitud: number | null;
  longitud: number | null;
  direccion: string | null;
  ciudad: string | null;
  estado: string;
  prioridad: string;
  created_at: string;
  updated_at: string;
}

export interface Alerta {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string;
  fuente: string | null;
  nivel: string;
  latitud: number | null;
  longitud: number | null;
  activa: number;
  created_at: string;
}

export interface CiudadEmergencia {
  id: string;
  ciudad: string;
  departamento: string;
  latitud: number;
  longitud: number;
  bomberos: string | null;
  policia: string | null;
  alcaldia: string | null;
  cruz_roja: string | null;
  defensa_civil: string | null;
  gestion_riesgo: string | null;
  hospital: string | null;
  linea_emergencia: string;
  created_at: string;
}

export type TiposEmergencia = 'persona_atrapada' | 'herido' | 'desaparecido' | 'incendio' | 'inundacion' | 'derrrumbe' | 'otro';
export type TiposRescatista = 'bombero' | 'medico' | 'enfermero' | 'rescatista' | 'voluntario' | 'otro';
export type EstadoEmergencia = 'pendiente' | 'en_proceso' | 'atendida' | 'cerrada';
export type EstadoSubsidio = 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada';
export type EstadoVivienda = 'destruida_total' | 'destruida_parcial' | 'inhabitable' | 'danos_graves';

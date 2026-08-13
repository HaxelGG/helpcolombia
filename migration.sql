-- =====================================================
-- COLOMBIA RESPONDE - Esquema PostgreSQL (Neon)
-- Ejecutar este script en el SQL Editor de Neon
-- =====================================================

CREATE TABLE IF NOT EXISTS emergencies (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  nombre_contacto TEXT NOT NULL,
  telefono_contacto TEXT NOT NULL,
  latitud DOUBLE PRECISION NOT NULL,
  longitud DOUBLE PRECISION NOT NULL,
  direccion TEXT,
  estado TEXT DEFAULT 'pendiente',
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rescuers (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT,
  disponibilidad TEXT,
  latitud DOUBLE PRECISION,
  longitud DOUBLE PRECISION,
  estado TEXT DEFAULT 'activo',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS centros_acopio (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  direccion TEXT NOT NULL,
  latitud DOUBLE PRECISION NOT NULL,
  longitud DOUBLE PRECISION NOT NULL,
  telefono TEXT,
  horario TEXT,
  necesidades TEXT,
  capacidad TEXT,
  estado TEXT DEFAULT 'activo',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subsidies (
  id TEXT PRIMARY KEY,
  nombre_solicitante TEXT NOT NULL,
  tipo_documento TEXT NOT NULL,
  numero_documento TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT,
  direccion_vivienda TEXT NOT NULL,
  latitud_vivienda DOUBLE PRECISION,
  longitud_vivienda DOUBLE PRECISION,
  municipio TEXT NOT NULL,
  departamento TEXT NOT NULL,
  tipo_vivienda TEXT,
  estado_vivienda TEXT NOT NULL,
  num_habitantes INTEGER,
  num_familiares_fallecidos INTEGER DEFAULT 0,
  detalle_fallecidos TEXT,
  ingresos_mensuales DOUBLE PRECISION,
  es_cabeza_familia INTEGER DEFAULT 0,
  tiene_discapacidad INTEGER DEFAULT 0,
  fotos TEXT,
  documentos TEXT,
  estado TEXT DEFAULT 'pendiente',
  notas_internas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS survival_messages (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  device_id TEXT,
  tipo TEXT NOT NULL,
  prioridad TEXT DEFAULT 'alta',
  mensaje TEXT,
  latitud DOUBLE PRECISION,
  longitud DOUBLE PRECISION,
  precision_gps DOUBLE PRECISION,
  location_timestamp TEXT,
  personas_count INTEGER,
  heridos_count INTEGER,
  ninos_count INTEGER,
  adultos_mayores_count INTEGER,
  direccion TEXT,
  referencia TEXT,
  ciudad TEXT,
  estado TEXT DEFAULT 'pendiente',
  sync_status TEXT DEFAULT 'synced',
  rescue_priority_score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_survival_client ON survival_messages(client_id);
CREATE INDEX IF NOT EXISTS idx_survival_estado ON survival_messages(estado);
CREATE INDEX IF NOT EXISTS idx_survival_prio ON survival_messages(prioridad, created_at DESC);

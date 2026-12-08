-- 1. Crear el rol de auditoría de solo lectura para el Discovery Engine
CREATE ROLE auditor_ro WITH LOGIN PASSWORD 'tu_clave';

-- Dar permisos mínimos de lectura
GRANT CONNECT ON DATABASE rat_lopdp TO auditor_ro;
GRANT USAGE ON SCHEMA public TO auditor_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO auditor_ro;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO auditor_ro;

-- 2. Crear las tablas principales del sistema LOPDP

-- Tabla: Registro de Actividades de Tratamiento (RAT)
CREATE TABLE IF NOT EXISTS rat_actividades (
    id SERIAL PRIMARY KEY,
    activo_informacion TEXT NOT NULL,
    responsable_encargado VARCHAR(50) NOT NULL,
    categoria_titulares TEXT NOT NULL,
    categoria_datos VARCHAR(50) NOT NULL,
    base_legitimadora VARCHAR(50) NOT NULL,
    finalidad TEXT NOT NULL,
    plazo_conservacion TEXT NOT NULL,
    medidas_seguridad TEXT NOT NULL,
    transferencias TEXT,
    eipd_requerida BOOLEAN DEFAULT FALSE,
    hash_integridad TEXT,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla: Solicitudes de Derechos ARSOP+
CREATE TABLE IF NOT EXISTS arsop_solicitudes (
    id_solicitud SERIAL PRIMARY KEY,
    tipo_derecho VARCHAR(50) NOT NULL,
    cedula_titular_hash TEXT NOT NULL,
    fecha_recepcion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_limite_legal TIMESTAMP WITH TIME ZONE NOT NULL,
    estado VARCHAR(50) DEFAULT 'en_proceso',
    respuesta_oficial TEXT,
    fecha_resolucion TIMESTAMP WITH TIME ZONE
);

-- Tabla: Gestión de Incidentes / Brechas
CREATE TABLE IF NOT EXISTS incidentes_brechas (
    id SERIAL PRIMARY KEY,
    tipo_brecha VARCHAR(50) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_deteccion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    alto_riesgo_titulares BOOLEAN DEFAULT FALSE,
    notificacion_spdp_limite TIMESTAMP WITH TIME ZONE,
    estado VARCHAR(50) DEFAULT 'investigacion'
);

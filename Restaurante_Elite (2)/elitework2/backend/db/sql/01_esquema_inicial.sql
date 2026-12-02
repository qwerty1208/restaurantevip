-- Script idempotente para la creación de esquemas iniciales del sistema de restaurante
-- Diseñado para PostgreSQL (Neon DB)

-- Tabla de Roles
CREATE TABLE IF NOT EXISTS roles (
    id_rol SERIAL PRIMARY KEY,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    correo_electronico VARCHAR(100) UNIQUE NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    id_rol INT REFERENCES roles(id_rol) ON DELETE SET NULL,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Categorías de Platillos
CREATE TABLE IF NOT EXISTS categorias (
    id_categoria SERIAL PRIMARY KEY,
    nombre_categoria VARCHAR(80) UNIQUE NOT NULL,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE
);

-- Tabla de Platillos (Mapeada para tarjetas y popover interactivo)
CREATE TABLE IF NOT EXISTS platillos (
    id_platillo SERIAL PRIMARY KEY,
    nombre_platillo VARCHAR(120) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    id_categoria INT REFERENCES categorias(id_categoria) ON DELETE RESTRICT,
    calorias INT DEFAULT 0,
    ingredientes TEXT,
    alergenos TEXT,
    disponible BOOLEAN DEFAULT TRUE,
    imagen_url VARCHAR(255),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------------
-- Programa de lealtad y reservaciones (migrado desde el proyecto Django)
-- ---------------------------------------------------------------------------
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS ultimo_acceso TIMESTAMP WITH TIME ZONE;
ALTER TABLE platillos ADD COLUMN IF NOT EXISTS destacado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS niveles (
    id_nivel SERIAL PRIMARY KEY,
    nombre_nivel VARCHAR(50) UNIQUE NOT NULL,
    visitas_min INT NOT NULL CHECK (visitas_min >= 0),
    visitas_max INT NOT NULL,
    beneficio TEXT NOT NULL DEFAULT '',
    CHECK (visitas_max >= visitas_min)
);

CREATE TABLE IF NOT EXISTS clientes (
    id_cliente SERIAL PRIMARY KEY,
    id_usuario INT UNIQUE NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    telefono VARCHAR(20) NOT NULL,
    visitas INT NOT NULL DEFAULT 0 CHECK (visitas >= 0),
    id_nivel INT REFERENCES niveles(id_nivel) ON DELETE SET NULL,
    membresia_inicio DATE,
    membresia_fin DATE
);

CREATE TABLE IF NOT EXISTS reservas (
    id_reserva SERIAL PRIMARY KEY,
    id_cliente INT NOT NULL REFERENCES clientes(id_cliente) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    comensales INT NOT NULL CHECK (comensales BETWEEN 1 AND 20),
    notas TEXT NOT NULL DEFAULT '',
    monto_consumo NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (monto_consumo >= 0),
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada'))
);
CREATE INDEX IF NOT EXISTS idx_reservas_cliente ON reservas(id_cliente);
CREATE INDEX IF NOT EXISTS idx_reservas_fecha ON reservas(fecha);

CREATE TABLE IF NOT EXISTS historial_ingresos (
    id_ingreso SERIAL PRIMARY KEY,
    id_cliente INT NOT NULL REFERENCES clientes(id_cliente) ON DELETE CASCADE,
    fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    monto NUMERIC(10, 2) NOT NULL DEFAULT 0,
    beneficio_aplicado TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS renovaciones_membresia (
    id_renovacion SERIAL PRIMARY KEY,
    id_cliente INT NOT NULL REFERENCES clientes(id_cliente) ON DELETE CASCADE,
    fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dias_agregados INT NOT NULL,
    fecha_anterior DATE,
    nueva_fecha DATE NOT NULL,
    id_admin INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS bitacora_admin (
    id_bitacora SERIAL PRIMARY KEY,
    id_admin INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    accion VARCHAR(200) NOT NULL,
    detalle TEXT NOT NULL DEFAULT '',
    fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

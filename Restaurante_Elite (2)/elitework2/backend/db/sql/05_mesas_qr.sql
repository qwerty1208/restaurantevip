-- Gestión de mesas y pedidos asociados a una mesa. Migración idempotente.
CREATE TABLE IF NOT EXISTS mesas (
 id_mesa BIGSERIAL PRIMARY KEY,
 nombre VARCHAR(40) NOT NULL UNIQUE,
 capacidad INT NOT NULL DEFAULT 4 CHECK (capacidad BETWEEN 1 AND 30),
 estado VARCHAR(20) NOT NULL DEFAULT 'disponible' CHECK (estado IN ('disponible','ocupada','reservada','limpieza')),
 codigo_qr VARCHAR(64) NOT NULL UNIQUE,
 activa BOOLEAN NOT NULL DEFAULT TRUE,
 creada_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS id_mesa BIGINT REFERENCES mesas(id_mesa) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_pedidos_mesa_fecha ON pedidos(id_mesa, fecha_creacion DESC);

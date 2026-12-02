-- Pedidos en línea + puntos de lealtad. Migración idempotente.
CREATE TABLE IF NOT EXISTS pedidos (
 id_pedido BIGSERIAL PRIMARY KEY,
 id_cliente INT NOT NULL REFERENCES clientes(id_cliente) ON DELETE CASCADE,
 estado VARCHAR(24) NOT NULL DEFAULT 'recibido' CHECK (estado IN ('recibido','preparando','listo','entregado','cancelado')),
 total NUMERIC(12,2) NOT NULL CHECK(total>=0),
 puntos_otorgados INT NOT NULL DEFAULT 0,
 notas TEXT NOT NULL DEFAULT '',
 fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS detalle_pedido (
 id_detalle BIGSERIAL PRIMARY KEY,
 id_pedido BIGINT NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
 id_platillo INT NOT NULL REFERENCES platillos(id_platillo),
 nombre_snapshot VARCHAR(120) NOT NULL,
 precio_unitario NUMERIC(10,2) NOT NULL CHECK(precio_unitario>=0),
 cantidad INT NOT NULL CHECK(cantidad BETWEEN 1 AND 50),
 subtotal NUMERIC(12,2) NOT NULL CHECK(subtotal>=0)
);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente_fecha ON pedidos(id_cliente, fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado_fecha ON pedidos(estado, fecha_creacion DESC);
ALTER TABLE clientes ADD COLUMN IF NOT EXISTS puntos INT NOT NULL DEFAULT 0 CHECK(puntos>=0);
ALTER TABLE clientes ADD COLUMN IF NOT EXISTS total_compras NUMERIC(12,2) NOT NULL DEFAULT 0;

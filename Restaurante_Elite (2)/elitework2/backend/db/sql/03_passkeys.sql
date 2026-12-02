-- WebAuthn / Passkeys: credenciales publicas; no se almacenan biometria ni imagenes faciales.
CREATE TABLE IF NOT EXISTS passkeys (
 id_passkey SERIAL PRIMARY KEY,
 id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
 credential_id TEXT UNIQUE NOT NULL,
 public_key BYTEA NOT NULL,
 sign_count BIGINT NOT NULL DEFAULT 0,
 transports TEXT NOT NULL DEFAULT '',
 nombre_dispositivo TEXT NOT NULL DEFAULT 'Passkey',
 fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_passkeys_usuario ON passkeys(id_usuario);
CREATE TABLE IF NOT EXISTS passkey_challenges (
 challenge_key TEXT PRIMARY KEY,
 challenge TEXT NOT NULL,
 email TEXT,
 id_usuario INT REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
 fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

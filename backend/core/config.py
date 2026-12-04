"""Configuración central del sistema. Todo valor sensible se lee del entorno (.env)."""

import os
import secrets
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from dotenv import load_dotenv

from backend.core.sistema_logs import logger_sistema


# Raíz del proyecto (backend/, static/, templates/, .env)
BASE_DIR = Path(__file__).resolve().parents[2]

# .env.local tiene prioridad sobre .env (load_dotenv no pisa valores ya cargados)
load_dotenv(BASE_DIR / ".env.local")
load_dotenv(BASE_DIR / ".env")

NOMBRE_RESTAURANTE: str = os.getenv("NOMBRE_RESTAURANTE", "Restaurante Élite")

DATABASE_URL: str = os.getenv("DATABASE_URL", "").strip()

ALGORITHM: str = "HS256"

SESION_HORAS: int = int(os.getenv("SESION_HORAS", "8"))

COOKIE_SEGURA: bool = os.getenv("COOKIE_SEGURA", "0") == "1"  # "1" en producción (HTTPS)

SECRET_KEY: str = os.getenv("SECRET_KEY", "")

if not SECRET_KEY:
    # Sin clave fija las sesiones se invalidan en cada reinicio.
    SECRET_KEY = secrets.token_hex(32)
    logger_sistema.warning("SECRET_KEY no definida: se generó una temporal.")

# Validar que exista la conexión configurada
if not DATABASE_URL:
    logger_sistema.error("DATABASE_URL no está configurada. Revisa tu archivo .env o .env.local")

# México (CDMX) no usa horario de verano desde 2022: UTC-6 fijo, sin depender de tzdata.
ZONA_HORARIA = timezone(timedelta(hours=-6))


def hoy() -> date:
    """Fecha actual en la zona horaria del restaurante."""
    return datetime.now(ZONA_HORARIA).date()

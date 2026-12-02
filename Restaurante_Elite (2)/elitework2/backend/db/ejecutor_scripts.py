"""Ejecuta en orden alfabético los scripts SQL de ``db/sql`` (todos son idempotentes).

Uso: ``python -m backend.db.ejecutor_scripts``. Si un script falla, el proceso
termina con error para que el despliegue no continúe con una base a medias.
"""

import sys
from pathlib import Path

from backend.core.sistema_logs import logger_sistema
from backend.db.conexion import obtener_conexion

DIRECTORIO_SQL = Path(__file__).parent / "sql"


def ejecutar_scripts_sql(directorio: Path = DIRECTORIO_SQL) -> None:
    """Aplica todos los .sql del directorio dentro de una única transacción."""
    scripts = sorted(directorio.glob("*.sql"))
    with obtener_conexion() as conexion, conexion.cursor() as cursor:
        for script in scripts:
            logger_sistema.info(f"Ejecutando {script.name}")
            cursor.execute(script.read_text(encoding="utf-8"))
    logger_sistema.info(f"{len(scripts)} script(s) aplicados correctamente.")


if __name__ == "__main__":
    try:
        ejecutar_scripts_sql()
    except Exception:
        sys.exit(1)

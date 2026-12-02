"""Acceso a PostgreSQL (Neon).

- ``consultar`` / ``consultar_uno`` / ``ejecutar``: operaciones sueltas (abren y cierran su conexión).
- ``transaccion()``: agrupa varias operaciones en una sola conexión y un solo commit.
  Si algo falla, se revierte todo. Es reentrante: usarla dentro de otra reutiliza la misma.
"""

from contextlib import contextmanager
from contextvars import ContextVar
import time
from typing import Any, Dict, Iterator, List, Optional

import psycopg2
from psycopg2.extras import RealDictCursor

from backend.core import config
from backend.core.sistema_logs import logger_sistema

_conexion_actual: ContextVar = ContextVar("conexion_actual", default=None)

_MAX_REINTENTOS_CONEXION = 3
_ESPERA_REINTENTO_SEG = 0.4


def _conectar_con_reintento() -> Any:
    """Abre la conexión reintentando solo ante fallos transitorios al conectar."""
    ultimo_error: Optional[Exception] = None
    for intento in range(1, _MAX_REINTENTOS_CONEXION + 1):
        try:
            return psycopg2.connect(
                config.DATABASE_URL,
                cursor_factory=RealDictCursor,
                connect_timeout=10,
            )
        except psycopg2.OperationalError as error:
            ultimo_error = error
            logger_sistema.warning(
                f"Intento {intento}/{_MAX_REINTENTOS_CONEXION} de conexión a BD falló: {error}"
            )
            if intento < _MAX_REINTENTOS_CONEXION:
                time.sleep(_ESPERA_REINTENTO_SEG * intento)
    assert ultimo_error is not None
    raise ultimo_error


@contextmanager
def obtener_conexion() -> Iterator:
    """Abre una conexión; confirma al salir sin errores y revierte si hubo excepción."""
    conexion = _conectar_con_reintento()
    try:
        yield conexion
        conexion.commit()
    except Exception as error:
        try:
            conexion.rollback()
        except Exception as rollback_error:
            logger_sistema.warning(f"Error al hacer rollback: {rollback_error}")
        logger_sistema.error(f"Error de base de datos: {error}")
        raise
    finally:
        try:
            conexion.close()
        except Exception as close_error:
            logger_sistema.warning(f"Error al cerrar conexión: {close_error}")


@contextmanager
def transaccion() -> Iterator[None]:
    """Ejecuta varias operaciones de forma atómica sobre una única conexión."""
    if _conexion_actual.get() is not None:
        yield
        return
    with obtener_conexion() as conexion:
        marca = _conexion_actual.set(conexion)
        try:
            yield
        finally:
            _conexion_actual.reset(marca)


@contextmanager
def _cursor() -> Iterator:
    conexion = _conexion_actual.get()
    if conexion is not None:
        with conexion.cursor() as cursor:
            yield cursor
    else:
        with obtener_conexion() as nueva, nueva.cursor() as cursor:
            yield cursor


def consultar(sql: Any, parametros: Any = None) -> List[Dict[str, Any]]:
    """Ejecuta una consulta y devuelve todas las filas como diccionarios."""
    with _cursor() as cursor:
        cursor.execute(sql, parametros)
        return cursor.fetchall()


def consultar_uno(sql: Any, parametros: Any = None) -> Optional[Dict[str, Any]]:
    """Ejecuta una consulta (o INSERT/UPDATE ... RETURNING) y devuelve la primera fila o None."""
    with _cursor() as cursor:
        cursor.execute(sql, parametros)
        return cursor.fetchone()


def ejecutar(sql: Any, parametros: Any = None) -> int:
    """Ejecuta una sentencia sin resultado y devuelve las filas afectadas."""
    with _cursor() as cursor:
        cursor.execute(sql, parametros)
        return cursor.rowcount
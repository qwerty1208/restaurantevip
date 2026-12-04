"""Repositorio para la tabla opiniones en PostgreSQL."""

from typing import Any, Dict, List, Optional

from backend.db.conexion import consultar, consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase


class RepositorioOpinion(RepositorioBase):
    def __init__(self) -> None:
        super().__init__("opiniones", "id")

    def listar_recientes(
        self,
        limite: int = 50,
        estrellas: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        if estrellas is not None:
            sql = """
                SELECT
                    id,
                    nombre,
                    estrellas,
                    comentario,
                    usuario_id,
                    TO_CHAR(creado_en, 'DD/MM/YYYY') AS fecha
                FROM opiniones
                WHERE estrellas = %s
                ORDER BY id DESC
                LIMIT %s
            """
            return consultar(sql, (estrellas, limite))

        sql = """
            SELECT
                id,
                nombre,
                estrellas,
                comentario,
                usuario_id,
                TO_CHAR(creado_en, 'DD/MM/YYYY') AS fecha
            FROM opiniones
            ORDER BY id DESC
            LIMIT %s
        """
        return consultar(sql, (limite,))

    def obtener_resumen_estrellas(self) -> Dict[str, Any]:
        sql = """
            SELECT
                COUNT(*)::int AS total,
                COALESCE(ROUND(AVG(estrellas)::numeric, 1), 0)::float AS promedio,
                COUNT(*) FILTER (WHERE estrellas = 5)::int AS e5,
                COUNT(*) FILTER (WHERE estrellas = 4)::int AS e4,
                COUNT(*) FILTER (WHERE estrellas = 3)::int AS e3,
                COUNT(*) FILTER (WHERE estrellas = 2)::int AS e2,
                COUNT(*) FILTER (WHERE estrellas = 1)::int AS e1
            FROM opiniones
        """
        fila = consultar_uno(sql) or {}
        return {
            "total": int(fila.get("total") or 0),
            "promedio": float(fila.get("promedio") or 0.0),
            "conteo": {
                "5": int(fila.get("e5") or 0),
                "4": int(fila.get("e4") or 0),
                "3": int(fila.get("e3") or 0),
                "2": int(fila.get("e2") or 0),
                "1": int(fila.get("e1") or 0),
            },
        }

    def crear_opinion(
        self,
        nombre: str,
        estrellas: int,
        comentario: str,
        usuario_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        sql = """
            INSERT INTO opiniones (nombre, estrellas, comentario, usuario_id)
            VALUES (%s, %s, %s, %s)
            RETURNING
                id,
                nombre,
                estrellas,
                comentario,
                usuario_id,
                TO_CHAR(creado_en, 'DD/MM/YYYY') AS fecha
        """
        fila = consultar_uno(sql, (nombre, estrellas, comentario, usuario_id))
        assert fila is not None
        return dict(fila)
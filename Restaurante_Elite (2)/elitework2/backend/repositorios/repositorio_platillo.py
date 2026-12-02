"""Repositorio de Platillos y Categorías: heredan el CRUD genérico y añaden sus consultas."""

from typing import Any, Dict, List, Optional

from backend.db.conexion import consultar, consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase

_CON_CATEGORIA = """
    SELECT p.*, c.nombre_categoria AS categoria
    FROM platillos p LEFT JOIN categorias c USING (id_categoria)"""


class RepositorioCategoria(RepositorioBase):
    """Consultas sobre la tabla ``categorias``."""

    def __init__(self) -> None:
        super().__init__("categorias", "id_categoria")

    def activas(self) -> List[Dict[str, Any]]:
        return consultar("SELECT * FROM categorias WHERE activo IS NOT FALSE ORDER BY id_categoria")


class RepositorioPlatillo(RepositorioBase):
    """Consultas sobre la tabla ``platillos`` (siempre con el nombre de su categoría)."""

    def __init__(self) -> None:
        super().__init__("platillos", "id_platillo")

    def obtener_disponibles(self, solo_destacados: bool = False) -> List[Dict[str, Any]]:
        """Platillos del menú público, ordenados por categoría (destacados primero)."""
        return consultar(
            f"{_CON_CATEGORIA} WHERE p.disponible AND (NOT %s OR p.destacado) "
            "ORDER BY p.id_categoria, p.destacado DESC, p.nombre_platillo", (solo_destacados,))

    def listar_todos(self) -> List[Dict[str, Any]]:
        """Todos los platillos (también los agotados) para la gestión del menú."""
        return consultar(f"{_CON_CATEGORIA} ORDER BY p.id_categoria, p.nombre_platillo")

    def obtener_con_categoria(self, id_platillo: int) -> Optional[Dict[str, Any]]:
        return consultar_uno(f"{_CON_CATEGORIA} WHERE p.id_platillo = %s", (id_platillo,))

    def alternar_disponibilidad(self, id_platillo: int) -> Optional[Dict[str, Any]]:
        """Invierte disponible/agotado de forma atómica y devuelve el platillo."""
        return consultar_uno(
            "UPDATE platillos SET disponible = NOT COALESCE(disponible, TRUE) WHERE id_platillo = %s RETURNING *",
            (id_platillo,))

    def contadores(self) -> Dict[str, int]:
        return consultar_uno("""
            SELECT COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE disponible) AS disponibles,
                   COUNT(*) FILTER (WHERE NOT COALESCE(disponible, TRUE)) AS agotados,
                   COUNT(*) FILTER (WHERE destacado) AS destacados
            FROM platillos""")

"""Repositorio de niveles del programa de lealtad."""

from typing import Any, Dict, Optional

from backend.db.conexion import consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase


class RepositorioNivel(RepositorioBase):
    """Consultas sobre la tabla ``niveles``."""

    def __init__(self) -> None:
        super().__init__("niveles", "id_nivel")

    def por_visitas(self, visitas: int) -> Optional[Dict[str, Any]]:
        """Nivel que corresponde a un número de visitas."""
        return consultar_uno(
            "SELECT * FROM niveles WHERE %s BETWEEN visitas_min AND visitas_max "
            "ORDER BY visitas_min DESC LIMIT 1", (visitas,))

    def siguiente(self, visitas: int) -> Optional[Dict[str, Any]]:
        """Primer nivel que aún no se alcanza (None si ya está en el máximo)."""
        return consultar_uno("SELECT * FROM niveles WHERE visitas_min > %s ORDER BY visitas_min LIMIT 1", (visitas,))

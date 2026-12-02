"""Repositorios de historiales: consumos, renovaciones de membresía y bitácora del administrador."""

from typing import Any, Dict, List

from backend.db.conexion import consultar
from backend.repositorios.repositorio_base import RepositorioBase


class RepositorioIngreso(RepositorioBase):
    """Visitas completadas con su consumo y beneficio aplicado."""

    def __init__(self) -> None:
        super().__init__("historial_ingresos", "id_ingreso")

    def de_cliente(self, id_cliente: int, limite: int = 10) -> List[Dict[str, Any]]:
        return consultar(
            "SELECT * FROM historial_ingresos WHERE id_cliente = %s ORDER BY fecha DESC LIMIT %s",
            (id_cliente, limite))


class RepositorioRenovacion(RepositorioBase):
    """Renovaciones de membresía hechas por administradores."""

    def __init__(self) -> None:
        super().__init__("renovaciones_membresia", "id_renovacion")

    def de_cliente(self, id_cliente: int, limite: int = 10) -> List[Dict[str, Any]]:
        return consultar(
            """SELECT rm.*, u.nombre_completo AS administrador
               FROM renovaciones_membresia rm LEFT JOIN usuarios u ON u.id_usuario = rm.id_admin
               WHERE rm.id_cliente = %s ORDER BY rm.fecha DESC LIMIT %s""",
            (id_cliente, limite))


class RepositorioBitacora(RepositorioBase):
    """Registro de acciones administrativas."""

    def __init__(self) -> None:
        super().__init__("bitacora_admin", "id_bitacora")

    def recientes(self, limite: int = 100) -> List[Dict[str, Any]]:
        return consultar(
            """SELECT b.*, u.nombre_completo AS administrador
               FROM bitacora_admin b LEFT JOIN usuarios u ON u.id_usuario = b.id_admin
               ORDER BY b.fecha DESC LIMIT %s""",
            (limite,))

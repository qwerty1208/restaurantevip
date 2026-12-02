"""Repositorio de Clientes (perfil + usuario + nivel en una sola consulta)."""

from datetime import date, timedelta
from typing import Any, Dict, List, Optional

from backend.db.conexion import consultar, consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase

DIAS_POR_VENCER = 30

_DETALLE = """
    SELECT c.*, u.nombre_completo, u.correo_electronico, u.activo,
           n.nombre_nivel, n.beneficio, n.visitas_min AS nivel_visitas_min
    FROM clientes c
    JOIN usuarios u USING (id_usuario)
    LEFT JOIN niveles n USING (id_nivel)"""


class RepositorioCliente(RepositorioBase):
    """Consultas sobre ``clientes`` y sus relaciones."""

    def __init__(self) -> None:
        super().__init__("clientes", "id_cliente")

    def obtener_detalle(self, id_cliente: int) -> Optional[Dict[str, Any]]:
        return consultar_uno(f"{_DETALLE} WHERE c.id_cliente = %s", (id_cliente,))

    def obtener_por_usuario(self, id_usuario: int) -> Optional[Dict[str, Any]]:
        return consultar_uno(f"{_DETALLE} WHERE c.id_usuario = %s", (id_usuario,))

    def listar(self, hoy: date, buscar: str = "", estado: str = "") -> List[Dict[str, Any]]:
        """Clientes filtrados por nombre y por estado de membresía (activas/por_vencer/vencidas)."""
        return consultar(f"""{_DETALLE}
            WHERE u.nombre_completo ILIKE %(patron)s
              AND CASE %(estado)s
                    WHEN 'activas' THEN c.membresia_fin >= %(hoy)s
                    WHEN 'por_vencer' THEN c.membresia_fin BETWEEN %(hoy)s AND %(limite)s
                    WHEN 'vencidas' THEN c.membresia_fin < %(hoy)s
                    ELSE TRUE END
            ORDER BY u.nombre_completo""",
            {"patron": f"%{buscar}%", "estado": estado, "hoy": hoy, "limite": hoy + timedelta(days=DIAS_POR_VENCER)})

    def contadores(self, hoy: date) -> Dict[str, int]:
        """Totales por estado de membresía, en una sola consulta."""
        return consultar_uno("""
            SELECT COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE c.membresia_fin >= %(hoy)s) AS activas,
                   COUNT(*) FILTER (WHERE c.membresia_fin BETWEEN %(hoy)s AND %(limite)s) AS por_vencer,
                   COUNT(*) FILTER (WHERE c.membresia_fin < %(hoy)s) AS vencidas,
                   COUNT(*) FILTER (WHERE n.nombre_nivel = 'VIP') AS vip
            FROM clientes c LEFT JOIN niveles n USING (id_nivel)""",
            {"hoy": hoy, "limite": hoy + timedelta(days=DIAS_POR_VENCER)})

    def proximos_a_vencer(self, hoy: date, dias: int = 7) -> List[Dict[str, Any]]:
        return consultar(
            f"{_DETALLE} WHERE c.membresia_fin BETWEEN %s AND %s ORDER BY c.membresia_fin",
            (hoy, hoy + timedelta(days=dias)))

    def con_mas_visitas(self, limite: int = 5) -> List[Dict[str, Any]]:
        return consultar(f"{_DETALLE} ORDER BY c.visitas DESC, u.nombre_completo LIMIT %s", (limite,))

    def sumar_visita(self, id_cliente: int) -> int:
        """Incrementa las visitas de forma atómica y devuelve el nuevo total."""
        return consultar_uno(
            "UPDATE clientes SET visitas = visitas + 1 WHERE id_cliente = %s RETURNING visitas",
            (id_cliente,))["visitas"]

"""Repositorio de Reservaciones."""

from datetime import date
from typing import Any, Dict, List, Optional, Sequence

from backend.db.conexion import consultar, consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase

ESTADOS = ("pendiente", "confirmada", "cancelada", "completada")

_CON_CLIENTE = """
    SELECT r.*, u.nombre_completo AS cliente, c.telefono
    FROM reservas r
    JOIN clientes c USING (id_cliente)
    JOIN usuarios u USING (id_usuario)"""


class RepositorioReserva(RepositorioBase):
    """Consultas sobre la tabla ``reservas``."""

    def __init__(self) -> None:
        super().__init__("reservas", "id_reserva")

    def de_cliente(self, id_cliente: int, estados: Sequence[str], ascendente: bool = True) -> List[Dict[str, Any]]:
        """Reservaciones de un cliente en los estados indicados."""
        orden = "r.fecha, r.hora" if ascendente else "r.fecha DESC, r.hora DESC"
        return consultar(
            f"{_CON_CLIENTE} WHERE r.id_cliente = %s AND r.estado = ANY(%s) ORDER BY {orden}",
            (id_cliente, list(estados)))

    def listar(self, estado: str = "", buscar: str = "") -> List[Dict[str, Any]]:
        """Todas las reservaciones, filtradas por estado y nombre del cliente."""
        return consultar(
            f"""{_CON_CLIENTE}
                WHERE (%(estado)s = '' OR r.estado = %(estado)s) AND u.nombre_completo ILIKE %(patron)s
                ORDER BY r.fecha DESC, r.hora DESC""",
            {"estado": estado, "patron": f"%{buscar}%"})

    def de_fecha(self, dia: date) -> List[Dict[str, Any]]:
        return consultar(f"{_CON_CLIENTE} WHERE r.fecha = %s ORDER BY r.hora", (dia,))

    def activas_entre(self, desde: date, hasta: date) -> List[Dict[str, Any]]:
        """Reservaciones pendientes o confirmadas entre dos fechas (para cocina y servicio)."""
        return consultar(
            f"{_CON_CLIENTE} WHERE r.fecha BETWEEN %s AND %s AND r.estado IN ('pendiente', 'confirmada') "
            "ORDER BY r.fecha, r.hora", (desde, hasta))

    def recientes(self, limite: int = 6) -> List[Dict[str, Any]]:
        return consultar(f"{_CON_CLIENTE} ORDER BY r.id_reserva DESC LIMIT %s", (limite,))

    def contar_por_estado(self, id_cliente: Optional[int] = None) -> Dict[str, int]:
        """Conteo por estado (+ 'total'); opcionalmente de un solo cliente."""
        filas = consultar(
            "SELECT estado, COUNT(*) AS n FROM reservas WHERE %(c)s::int IS NULL OR id_cliente = %(c)s GROUP BY estado",
            {"c": id_cliente})
        conteo = {estado: 0 for estado in ESTADOS}
        conteo.update({fila["estado"]: fila["n"] for fila in filas})
        conteo["total"] = sum(conteo.values())
        return conteo

    def cambiar_estado(self, id_reserva: int, desde: Sequence[str], hasta: str, monto: Any = None) -> Optional[Dict[str, Any]]:
        """Transición atómica: solo cambia si la reservación sigue en un estado de origen válido."""
        return consultar_uno(
            "UPDATE reservas SET estado = %s, monto_consumo = COALESCE(%s, monto_consumo) "
            "WHERE id_reserva = %s AND estado = ANY(%s) RETURNING *",
            (hasta, monto, id_reserva, list(desde)))

    def editar_pendiente(self, id_reserva: int, id_cliente: int, datos: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Edita una reservación solo si es del cliente y sigue pendiente."""
        return consultar_uno(
            "UPDATE reservas SET fecha = %(fecha)s, hora = %(hora)s, comensales = %(comensales)s, notas = %(notas)s "
            "WHERE id_reserva = %(id)s AND id_cliente = %(cliente)s AND estado = 'pendiente' RETURNING *",
            {**datos, "id": id_reserva, "cliente": id_cliente})

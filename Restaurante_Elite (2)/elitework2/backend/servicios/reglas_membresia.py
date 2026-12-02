"""Reglas puras de la membresía (sin base de datos), fáciles de probar."""

from datetime import date, timedelta
from typing import Optional, Tuple

DIAS_POR_VENCER = 30
DIAS_RENOVACION = (30, 90, 180, 365)
DIAS_MEMBRESIA_INICIAL = 365


def dias_restantes(fin: Optional[date], hoy: date) -> int:
    """Días que le quedan a la membresía (0 si venció o no existe)."""
    return max((fin - hoy).days, 0) if fin else 0


def estado_membresia(fin: Optional[date], hoy: date) -> str:
    """'SIN MEMBRESÍA', 'VENCIDA', 'POR VENCER' o 'ACTIVA'."""
    if not fin:
        return "SIN MEMBRESÍA"
    if fin < hoy:
        return "VENCIDA"
    return "POR VENCER" if (fin - hoy).days <= DIAS_POR_VENCER else "ACTIVA"


def progreso_hacia_siguiente(visitas: int, minimo_actual: int, minimo_siguiente: Optional[int]) -> int:
    """Porcentaje (0-100) del avance entre el nivel actual y el siguiente."""
    if minimo_siguiente is None:
        return 100
    tramo = minimo_siguiente - minimo_actual
    return max(0, min(100, round((visitas - minimo_actual) * 100 / tramo))) if tramo > 0 else 100


def nueva_vigencia(inicio: Optional[date], fin: Optional[date], hoy: date, dias: int) -> Tuple[date, date]:
    """Renueva sumando días desde el fin vigente (o desde hoy si ya venció o no tenía)."""
    base = fin if fin and fin >= hoy else hoy
    return (inicio or hoy), base + timedelta(days=dias)


def con_estado(cliente: dict, hoy: date) -> dict:
    """Copia del cliente con su estado de membresía y días restantes calculados."""
    fin = cliente["membresia_fin"]
    return {**cliente, "estado": estado_membresia(fin, hoy), "dias": dias_restantes(fin, hoy)}

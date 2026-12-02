"""Filtros de formato para las plantillas (fechas y horas en español de México)."""

from datetime import date, datetime, time
from typing import Optional, Union

from backend.core.config import ZONA_HORARIA


def fecha(valor: Optional[Union[date, datetime]], formato: str = "%d/%m/%Y") -> str:
    """Formatea una fecha; guion largo si el valor es nulo."""
    if not valor:
        return "—"
    if isinstance(valor, datetime) and valor.tzinfo:
        valor = valor.astimezone(ZONA_HORARIA)
    return valor.strftime(formato)


def fecha_hora(valor: Optional[datetime]) -> str:
    """Formatea fecha y hora (convertida a la zona del restaurante)."""
    return fecha(valor, "%d/%m/%Y %H:%M")


def hora(valor: Optional[time]) -> str:
    """Formatea una hora como HH:MM."""
    return valor.strftime("%H:%M") if valor else "—"


FILTROS = {"fecha": fecha, "fecha_hora": fecha_hora, "hora": hora}

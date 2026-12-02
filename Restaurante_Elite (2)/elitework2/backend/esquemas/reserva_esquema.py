"""Esquemas de reservaciones (se usan para crear y para editar)."""

from datetime import date, time

from pydantic import BaseModel, field_validator

from backend.core.config import hoy


class ReservaBase(BaseModel):
    """Datos que el cliente captura en una reservación."""

    fecha: date
    hora: time
    comensales: int
    notas: str = ""

    @field_validator("comensales")
    @classmethod
    def validar_comensales(cls, valor: int) -> int:
        if not 1 <= valor <= 20:
            raise ValueError("El número de comensales debe estar entre 1 y 20.")
        return valor

    @field_validator("notas")
    @classmethod
    def validar_notas(cls, valor: str) -> str:
        valor = valor.strip()
        if len(valor) > 500:
            raise ValueError("Las notas no pueden exceder 500 caracteres.")
        return valor


class ReservaCrear(ReservaBase):
    """Reservación nueva o editada: la fecha no puede estar en el pasado."""

    @field_validator("fecha")
    @classmethod
    def validar_fecha(cls, valor: date) -> date:
        if valor < hoy():
            raise ValueError("La fecha de la reservación no puede ser anterior a hoy.")
        return valor

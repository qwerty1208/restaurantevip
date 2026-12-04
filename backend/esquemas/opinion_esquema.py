"""Esquemas Pydantic para opiniones de comensales."""

from typing import Optional
from pydantic import BaseModel, Field


class OpinionCrear(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=80)
    estrellas: int = Field(5, ge=1, le=5)
    comentario: str = Field(..., min_length=2, max_length=240)


class OpinionRespuesta(BaseModel):
    id: int
    nombre: str
    estrellas: int
    comentario: str
    fecha: str = "Opinión verificada"
    usuario_id: Optional[int] = None
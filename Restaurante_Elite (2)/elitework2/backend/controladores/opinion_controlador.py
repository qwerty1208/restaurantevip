"""Endpoints REST para consultar y publicar opiniones."""

from typing import Dict, Optional

from fastapi import APIRouter, Depends, Query, status

from backend.controladores.dependencias import usuario_actual
from backend.esquemas.opinion_esquema import OpinionCrear
from backend.servicios.opinion_servicio import OpinionServicio

router = APIRouter(prefix="/api/opiniones", tags=["Opiniones"])
_servicio = OpinionServicio()


@router.get("", status_code=status.HTTP_200_OK)
@router.get("/", status_code=status.HTTP_200_OK, include_in_schema=False)
def listar_opiniones(
    limite: int = 50,
    estrellas: Optional[int] = Query(default=None, ge=1, le=5),
):
    """Devuelve las opiniones guardadas (filtrables por estrella) y el resumen general."""
    return {
        "opiniones": _servicio.listar_opiniones(limite=limite, estrellas=estrellas),
        "resumen": _servicio.obtener_resumen(),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED, include_in_schema=False)
def crear_opinion(
    datos: OpinionCrear,
    usuario: Optional[Dict] = Depends(usuario_actual),
):
    """Guarda una nueva opinión en la base de datos."""
    opinion = _servicio.registrar_opinion(datos, usuario=usuario)
    return {
        "opinion": opinion,
        "resumen": _servicio.obtener_resumen(),
    }
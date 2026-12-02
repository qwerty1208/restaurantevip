"""Lógica de negocio para opiniones de comensales."""

from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status

from backend.esquemas.opinion_esquema import OpinionCrear, OpinionRespuesta
from backend.repositorios.repositorio_opinion import RepositorioOpinion


class OpinionServicio:
    def __init__(self) -> None:
        self._repo = RepositorioOpinion()

    def listar_opiniones(
        self,
        limite: int = 50,
        estrellas: Optional[int] = None,
    ) -> List[OpinionRespuesta]:
        limite_seguro = max(1, min(100, int(limite)))
        filtro_estrellas = None
        if estrellas is not None:
            if estrellas < 1 or estrellas > 5:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Las estrellas deben estar entre 1 y 5.",
                )
            filtro_estrellas = int(estrellas)

        filas = self._repo.listar_recientes(limite_seguro, estrellas=filtro_estrellas)
        return [
            OpinionRespuesta(
                id=fila["id"],
                nombre=fila["nombre"],
                estrellas=int(fila["estrellas"]),
                comentario=fila["comentario"],
                fecha=fila.get("fecha") or "Opinión verificada",
                usuario_id=fila.get("usuario_id"),
            )
            for fila in filas
        ]

    def obtener_resumen(self) -> Dict[str, Any]:
        return self._repo.obtener_resumen_estrellas()

    def registrar_opinion(
        self,
        datos: OpinionCrear,
        usuario: Optional[Dict] = None,
    ) -> OpinionRespuesta:
        nombre = datos.nombre.strip()
        comentario = datos.comentario.strip()
        estrellas = max(1, min(5, int(datos.estrellas)))

        if not nombre or not comentario:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debes indicar tu nombre y escribir tu opinión.",
            )

        usuario_id = None
        if isinstance(usuario, dict):
            usuario_id = usuario.get("id") or usuario.get("id_usuario")

        creada = self._repo.crear_opinion(
            nombre=nombre,
            estrellas=estrellas,
            comentario=comentario,
            usuario_id=usuario_id,
        )
        return OpinionRespuesta(
            id=creada["id"],
            nombre=creada["nombre"],
            estrellas=int(creada["estrellas"]),
            comentario=creada["comentario"],
            fecha=creada.get("fecha") or "Opinión verificada",
            usuario_id=creada.get("usuario_id"),
        )
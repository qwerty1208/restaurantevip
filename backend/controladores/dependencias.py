"""Dependencias de FastAPI: usuario en sesión y control de acceso por rol o sección."""

from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, Request, status
from fastapi.responses import Response

from backend.core import config, seguridad
from backend.core.permisos import ADMIN, CLIENTE, puede
from backend.repositorios.repositorio_cliente import RepositorioCliente
from backend.repositorios.repositorio_usuario import RepositorioUsuario

COOKIE_SESION = "sesion"
_usuarios = RepositorioUsuario()
_clientes = RepositorioCliente()


def iniciar_sesion(respuesta: Response, id_usuario: int) -> None:
    """Guarda el token de sesión en una cookie HttpOnly."""
    respuesta.set_cookie(
        COOKIE_SESION, seguridad.crear_token(id_usuario), max_age=config.SESION_HORAS * 3600,
        httponly=True, samesite="lax", secure=config.COOKIE_SEGURA)


def cerrar_sesion(respuesta: Response) -> None:
    respuesta.delete_cookie(COOKIE_SESION)


def usuario_actual(request: Request) -> Optional[Dict[str, Any]]:
    """Usuario activo de la sesión, o None si no hay sesión válida."""
    id_usuario = seguridad.leer_token(request.cookies.get(COOKIE_SESION))
    usuario = _usuarios.obtener_con_rol(id_usuario) if id_usuario else None
    return usuario if usuario and usuario["activo"] else None


def _autorizar(usuario: Optional[Dict[str, Any]], permitido: bool) -> Dict[str, Any]:
    if not usuario:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Inicia sesión para continuar.")
    if not permitido:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "No tienes permiso para esta sección.")
    return usuario


def _exigir_rol(rol: str):
    def dependencia(usuario: Optional[Dict[str, Any]] = Depends(usuario_actual)) -> Dict[str, Any]:
        return _autorizar(usuario, bool(usuario) and usuario["nombre_rol"] == rol)
    return dependencia


def exigir_seccion(seccion: str):
    """Dependencia que deja pasar solo a los roles autorizados para una sección del panel."""
    def dependencia(usuario: Optional[Dict[str, Any]] = Depends(usuario_actual)) -> Dict[str, Any]:
        return _autorizar(usuario, bool(usuario) and puede(usuario["nombre_rol"], seccion))
    return dependencia


requerir_admin = _exigir_rol(ADMIN)
requerir_cliente = _exigir_rol(CLIENTE)


def cliente_actual(usuario: Dict[str, Any] = Depends(requerir_cliente)) -> Dict[str, Any]:
    """Perfil de cliente del usuario en sesión (con nivel y membresía)."""
    cliente = _clientes.obtener_por_usuario(usuario["id_usuario"])
    if not cliente:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Tu usuario no tiene perfil de cliente.")
    return cliente

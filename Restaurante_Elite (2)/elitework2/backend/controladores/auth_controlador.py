"""Vistas de autenticación: login, registro y cierre de sesión."""

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Form, Request
from pydantic import ValidationError

from backend.controladores.dependencias import cerrar_sesion, iniciar_sesion, usuario_actual
from backend.core.errores import ErrorNegocio, mensaje_validacion
from backend.core.permisos import CLIENTE
from backend.core.plantillas import redirigir, renderizar
from backend.esquemas.auth_esquema import UsuarioRegistro
from backend.servicios.auth_servicio import AuthServicio

router = APIRouter(tags=["Autenticación"])
_servicio = AuthServicio()


def _inicio_de(usuario: Dict[str, Any]) -> str:
    return "/mi-cuenta" if usuario["nombre_rol"] == CLIENTE else "/panel"


@router.get("/login")
def vista_login(request: Request, usuario: Optional[dict] = Depends(usuario_actual)):
    return redirigir(_inicio_de(usuario)) if usuario else renderizar(request, "login.html")


@router.post("/login")
def procesar_login(correo: str = Form(...), contrasena: str = Form(...)):
    try:
        usuario = _servicio.autenticar(correo, contrasena)
    except ErrorNegocio as error:
        return redirigir("/login", str(error), "error")
    respuesta = redirigir(_inicio_de(usuario))
    iniciar_sesion(respuesta, usuario["id_usuario"])
    return respuesta


@router.get("/registro")
def vista_registro(request: Request, usuario: Optional[dict] = Depends(usuario_actual)):
    return redirigir(_inicio_de(usuario)) if usuario else renderizar(request, "registro.html")


@router.post("/registro")
def procesar_registro(
    request: Request, nombre: str = Form(...), telefono: str = Form(...), correo: str = Form(...),
    contrasena: str = Form(...), confirmar: str = Form(...),
):
    try:
        usuario = _servicio.registrar(UsuarioRegistro(
            nombre_completo=nombre, telefono=telefono, correo_electronico=correo,
            contrasena=contrasena, confirmar_contrasena=confirmar))
    except (ValidationError, ErrorNegocio) as error:
        mensaje = mensaje_validacion(error) if isinstance(error, ValidationError) else str(error)
        return renderizar(request, "registro.html", status_code=400, error=mensaje,
                          form={"nombre": nombre, "telefono": telefono, "correo": correo})
    respuesta = redirigir("/mi-cuenta", "¡Cuenta creada! Ya puedes reservar tu mesa.")
    iniciar_sesion(respuesta, usuario["id_usuario"])
    return respuesta


@router.post("/logout")
def cerrar():
    respuesta = redirigir("/", "Sesión cerrada.")
    cerrar_sesion(respuesta)
    return respuesta

"""Utilidades de la capa web: render de plantillas, redirecciones y mensajes flash.

El mensaje flash viaja en una cookie de vida corta que se borra al mostrarse
(equivalente a ``django.contrib.messages``), así no se refleja texto de la URL.
"""

from typing import Callable, Optional
from urllib.parse import quote, unquote

from fastapi import Request
from fastapi.responses import RedirectResponse
from fastapi.templating import Jinja2Templates

from backend.core.config import BASE_DIR, NOMBRE_RESTAURANTE, hoy
from backend.core.errores import ErrorNegocio
from backend.core.formatos import FILTROS
from backend.core.permisos import enlaces_panel, etiqueta_rol, puede

COOKIE_FLASH = "flash"

plantillas = Jinja2Templates(directory=str(BASE_DIR / "templates"))
plantillas.env.filters.update(FILTROS)
plantillas.env.globals.update(hoy=hoy, marca=NOMBRE_RESTAURANTE, puede=puede, enlaces_panel=enlaces_panel, etiqueta_rol=etiqueta_rol)


def redirigir(url: str, mensaje: Optional[str] = None, tipo: str = "exito") -> RedirectResponse:
    """Redirección 303 (POST → GET) con mensaje flash opcional ('exito' o 'error')."""
    respuesta = RedirectResponse(url, status_code=303)
    if mensaje:
        respuesta.set_cookie(COOKIE_FLASH, quote(f"{tipo}|{mensaje}"), max_age=30, httponly=True, samesite="lax")
    return respuesta


def resolver(operacion: Callable[[], str], destino: str) -> RedirectResponse:
    """Ejecuta una operación de negocio que devuelve su mensaje de éxito.

    Si lanza ErrorNegocio, redirige al mismo destino mostrando el error.
    """
    try:
        return redirigir(destino, operacion())
    except ErrorNegocio as error:
        return redirigir(destino, str(error), "error")


def renderizar(request: Request, plantilla: str, usuario: Optional[dict] = None, status_code: int = 200, **contexto):
    """Renderiza una plantilla con el usuario en sesión y el mensaje flash pendiente.

    Para mostrar un error de formulario conservando lo escrito, pasar ``error="..."``
    (junto con los valores) y ``status_code=400`` en lugar de redirigir.
    """
    flash = None
    if COOKIE_FLASH in request.cookies:
        tipo, _, mensaje = unquote(request.cookies[COOKIE_FLASH]).partition("|")
        flash = {"tipo": tipo if tipo in ("exito", "error") else "exito", "mensaje": mensaje}
    respuesta = plantillas.TemplateResponse(request, plantilla, {"usuario": usuario, "flash": flash, **contexto},
                                              status_code=status_code)
    if flash:
        respuesta.delete_cookie(COOKIE_FLASH)
    return respuesta

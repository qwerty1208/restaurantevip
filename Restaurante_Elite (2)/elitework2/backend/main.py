"""Punto de entrada de la aplicación FastAPI (Restaurante Élite)."""

import mimetypes
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import Depends, FastAPI, Request
from fastapi.exception_handlers import http_exception_handler
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from backend.controladores import auth_controlador, cliente_controlador, menu_controlador, panel_controlador, platillo_controlador, passkey_controlador, pedidos_controlador, mesas_controlador
from backend.controladores.dependencias import usuario_actual
from backend.db.conexion import consultar_uno
from backend.core.config import BASE_DIR, NOMBRE_RESTAURANTE
from backend.core.plantillas import redirigir, renderizar
from backend.core.sistema_logs import logger_sistema


# En algunos Windows el registro del sistema declara .js como text/plain y el navegador
# rechaza los módulos ES6 sin mostrar ningún error en pantalla.
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")


@asynccontextmanager
async def ciclo_vida(_: FastAPI):
    logger_sistema.info(f"Servidor de {NOMBRE_RESTAURANTE} iniciado.")
    yield


app = FastAPI(title=NOMBRE_RESTAURANTE, description="Menú, reservaciones y programa de lealtad.",
              version="5.0.0", lifespan=ciclo_vida)

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
for modulo in (auth_controlador, cliente_controlador, panel_controlador, menu_controlador, platillo_controlador, passkey_controlador, pedidos_controlador, mesas_controlador):
    app.include_router(modulo.router)


@app.exception_handler(StarletteHTTPException)
async def manejar_http(request: Request, error: StarletteHTTPException):
    """En la API devuelve JSON; en páginas, un 401/403 redirige con un aviso."""
    if request.url.path.startswith("/api") or error.status_code not in (401, 403):
        return await http_exception_handler(request, error)
    if error.status_code == 401:
        return redirigir("/login", "Inicia sesión para continuar.", "error")
    return redirigir("/", "No tienes permiso para esa sección.", "error")


@app.get("/", include_in_schema=False)
def inicio(request: Request, usuario: Optional[dict] = Depends(usuario_actual)):
    """Página pública con el menú de platillos."""
    return renderizar(request, "index.html", usuario)


@app.get("/menu", include_in_schema=False)
def carta(request: Request, mesa: Optional[str] = None, usuario: Optional[dict] = Depends(usuario_actual)):
    """Carta completa; conserva el código QR cuando se abre desde una mesa."""
    contexto = consultar_uno("SELECT id_mesa,nombre FROM mesas WHERE codigo_qr=%s AND activa=TRUE", (mesa,)) if mesa else None
    return renderizar(request, "menu.html", usuario, mesa_qr=mesa if contexto else None, mesa_nombre=contexto["nombre"] if contexto else None)

from backend.controladores import (
    auth_controlador,
    cliente_controlador,
    menu_controlador,
    panel_controlador,
    platillo_controlador,
    passkey_controlador,
    pedidos_controlador,
    mesas_controlador,
    opinion_controlador,
)
for modulo in (
    auth_controlador,
    cliente_controlador,
    panel_controlador,
    menu_controlador,
    platillo_controlador,
    passkey_controlador,
    pedidos_controlador,
    mesas_controlador,
    opinion_controlador,
):
    app.include_router(modulo.router)
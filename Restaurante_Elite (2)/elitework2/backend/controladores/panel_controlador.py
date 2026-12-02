"""Vistas del panel del personal. Cada ruta declara la sección que exige (ver core/permisos.py)."""

from typing import Any, Dict, Literal

from fastapi import APIRouter, Depends, Form, Request
from pydantic import ValidationError

from backend.controladores.dependencias import exigir_seccion
from backend.core.errores import ErrorNegocio, mensaje_validacion
from backend.core.permisos import ADMIN, CHEF
from backend.core.plantillas import redirigir, renderizar, resolver
from backend.esquemas.auth_esquema import UsuarioPersonal
from backend.servicios.auth_servicio import AuthServicio
from backend.servicios.cliente_servicio import ClienteServicio
from backend.servicios.panel_servicio import PanelServicio
from backend.servicios.reserva_servicio import ReservaServicio

router = APIRouter(prefix="/panel", tags=["Panel"])
_panel = PanelServicio()
_clientes = ClienteServicio()
_reservas = ReservaServicio()
_auth = AuthServicio()

Usuario = Dict[str, Any]


@router.get("")
def inicio(request: Request, usuario: Usuario = Depends(exigir_seccion("inicio"))):
    """Cada rol ve su propio tablero."""
    rol = usuario["nombre_rol"]
    if rol == ADMIN:
        return renderizar(request, "panel/inicio.html", usuario, **_panel.inicio())
    if rol == CHEF:
        return renderizar(request, "panel/inicio_cocina.html", usuario, **_panel.inicio_cocina())
    return renderizar(request, "panel/inicio_servicio.html", usuario, **_panel.inicio_servicio())


# ---------------------------------------------------------------- Clientes
@router.get("/clientes")
def clientes(request: Request, buscar: str = "", estado: str = "", usuario: Usuario = Depends(exigir_seccion("clientes"))):
    return renderizar(request, "panel/clientes.html", usuario, buscar=buscar, estado=estado, **_clientes.listado(buscar, estado))


@router.get("/clientes/{id_cliente}")
def cliente(id_cliente: int, request: Request, usuario: Usuario = Depends(exigir_seccion("clientes"))):
    try:
        datos = _clientes.detalle(id_cliente)
    except ErrorNegocio as error:
        return redirigir("/panel/clientes", str(error), "error")
    return renderizar(request, "panel/cliente_detalle.html", usuario, **datos)


# ----------------------------------------------------------- Reservaciones
@router.get("/reservaciones")
def reservaciones(request: Request, buscar: str = "", estado: str = "", usuario: Usuario = Depends(exigir_seccion("reservaciones"))):
    return renderizar(request, "panel/reservaciones.html", usuario, buscar=buscar, estado=estado, **_reservas.listado(estado, buscar))


@router.post("/reservaciones/{id_reserva}/{accion}", dependencies=[Depends(exigir_seccion("gestion_reservas"))])
def accion_reserva(id_reserva: int, accion: Literal["confirmar", "cancelar", "completar"], monto: str = Form("")):
    return resolver(lambda: _reservas.aplicar_accion(id_reserva, accion, monto), "/panel/reservaciones")


# -------------------------------------------------------------- Membresías
@router.get("/membresias")
def membresias(request: Request, buscar: str = "", estado: str = "", usuario: Usuario = Depends(exigir_seccion("membresias"))):
    return renderizar(request, "panel/membresias.html", usuario, buscar=buscar, estado=estado, **_clientes.listado(buscar, estado))


@router.post("/membresias/{id_cliente}/renovar")
def renovar(id_cliente: int, dias: int = Form(...), admin: Usuario = Depends(exigir_seccion("membresias"))):
    return resolver(lambda: f"Membresía renovada hasta el {_clientes.renovar(id_cliente, dias, admin):%d/%m/%Y}.",
                    "/panel/membresias")


@router.post("/membresias/{id_cliente}/nivel")
def cambiar_nivel(id_cliente: int, id_nivel: int = Form(...), admin: Usuario = Depends(exigir_seccion("membresias"))):
    return resolver(lambda: f"Nivel actualizado a {_clientes.cambiar_nivel(id_cliente, id_nivel, admin)}.",
                    "/panel/membresias")


# ----------------------------------------------------------------- Cuentas
@router.get("/cuentas")
def cuentas(request: Request, buscar: str = "", usuario: Usuario = Depends(exigir_seccion("cuentas"))):
    return renderizar(request, "panel/cuentas.html", usuario, buscar=buscar, **_panel.cuentas(buscar))


@router.post("/cuentas/nueva")
def crear_cuenta(request: Request, nombre: str = Form(...), correo: str = Form(...), contrasena: str = Form(...),
                 rol: str = Form(...), admin: Usuario = Depends(exigir_seccion("cuentas"))):
    try:
        datos = UsuarioPersonal(nombre_completo=nombre, correo_electronico=correo, contrasena=contrasena, rol=rol)
        return resolver(lambda: _auth.crear_personal(datos, admin), "/panel/cuentas")
    except ValidationError as error:
        return redirigir("/panel/cuentas", mensaje_validacion(error), "error")


@router.post("/cuentas/{id_usuario}/estado")
def estado_cuenta(id_usuario: int, activo: str = Form(...), admin: Usuario = Depends(exigir_seccion("cuentas"))):
    return resolver(lambda: _auth.cambiar_estado(id_usuario, activo == "1", admin), "/panel/cuentas")


# ---------------------------------------------------------------- Bitácora
@router.get("/bitacora")
def bitacora(request: Request, usuario: Usuario = Depends(exigir_seccion("bitacora"))):
    return renderizar(request, "panel/bitacora.html", usuario, **_panel.bitacora())

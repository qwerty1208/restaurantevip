"""Vistas del cliente: su cuenta y la gestión de sus reservaciones."""

from typing import Any, Dict

from fastapi import APIRouter, Depends, Form, Request
from pydantic import ValidationError

from backend.controladores.dependencias import cliente_actual, requerir_cliente
from backend.core.errores import ErrorNegocio, mensaje_validacion
from backend.core.plantillas import redirigir, renderizar, resolver
from backend.esquemas.reserva_esquema import ReservaCrear
from backend.servicios.cliente_servicio import ClienteServicio
from backend.servicios.reserva_servicio import ReservaServicio

router = APIRouter(tags=["Cliente"], dependencies=[Depends(requerir_cliente)])
_clientes = ClienteServicio()
_reservas = ReservaServicio()
CUENTA = "/mi-cuenta"


def _parsear(fecha: str, hora: str, comensales: str, notas: str) -> ReservaCrear:
    return ReservaCrear(fecha=fecha, hora=hora, comensales=comensales, notas=notas)


def _con_error(request, usuario, mensaje, fecha, hora, comensales, notas, id_reserva=None):
    """Vuelve a mostrar el formulario con el error y lo que el cliente había escrito."""
    reserva = {"id_reserva": id_reserva, "fecha": fecha, "hora": hora, "comensales": comensales, "notas": notas}
    return renderizar(request, "cliente/reserva_form.html", usuario, status_code=400, error=mensaje, reserva=reserva)


@router.get(CUENTA)
def vista_cuenta(request: Request, usuario: Dict[str, Any] = Depends(requerir_cliente),
                 cliente: Dict[str, Any] = Depends(cliente_actual)):
    return renderizar(request, "cliente/cuenta.html", usuario, **_clientes.resumen_cuenta(cliente))


@router.get("/reservaciones/nueva")
def vista_nueva(request: Request, usuario: Dict[str, Any] = Depends(requerir_cliente)):
    return renderizar(request, "cliente/reserva_form.html", usuario, reserva=None)


@router.post("/reservaciones/nueva")
def crear_reserva(request: Request, fecha: str = Form(...), hora: str = Form(...), comensales: str = Form(...),
                  notas: str = Form(""), usuario: Dict[str, Any] = Depends(requerir_cliente),
                  cliente: Dict[str, Any] = Depends(cliente_actual)):
    try:
        datos = _parsear(fecha, hora, comensales, notas)
    except ValidationError as error:
        return _con_error(request, usuario, mensaje_validacion(error), fecha, hora, comensales, notas)
    return resolver(lambda: _reservas.crear(cliente["id_cliente"], datos), CUENTA)


@router.get("/reservaciones/{id_reserva}/editar")
def vista_editar(id_reserva: int, request: Request, usuario: Dict[str, Any] = Depends(requerir_cliente),
                 cliente: Dict[str, Any] = Depends(cliente_actual)):
    try:
        reserva = _reservas.obtener_editable(id_reserva, cliente["id_cliente"])
    except ErrorNegocio as error:
        return redirigir(CUENTA, str(error), "error")
    return renderizar(request, "cliente/reserva_form.html", usuario, reserva=reserva)


@router.post("/reservaciones/{id_reserva}/editar")
def editar_reserva(id_reserva: int, request: Request, fecha: str = Form(...), hora: str = Form(...),
                   comensales: str = Form(...), notas: str = Form(""),
                   usuario: Dict[str, Any] = Depends(requerir_cliente), cliente: Dict[str, Any] = Depends(cliente_actual)):
    try:
        datos = _parsear(fecha, hora, comensales, notas)
    except ValidationError as error:
        return _con_error(request, usuario, mensaje_validacion(error), fecha, hora, comensales, notas, id_reserva)
    return resolver(lambda: _reservas.editar(id_reserva, cliente["id_cliente"], datos), CUENTA)


@router.post("/reservaciones/{id_reserva}/cancelar")
def cancelar_reserva(id_reserva: int, cliente: Dict[str, Any] = Depends(cliente_actual)):
    return resolver(lambda: _reservas.cancelar_propia(id_reserva, cliente["id_cliente"]), CUENTA)

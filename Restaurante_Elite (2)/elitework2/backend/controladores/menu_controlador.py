"""Gestión del menú desde el panel (chef y administrador): alta, edición, agotar y baja de platillos."""

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, Form, Request
from pydantic import ValidationError

from backend.controladores.dependencias import exigir_seccion
from backend.core.errores import ErrorNegocio, mensaje_validacion
from backend.core.plantillas import redirigir, renderizar, resolver
from backend.esquemas.platillo_esquema import PlatilloFormulario
from backend.servicios.platillo_servicio import PlatilloServicio

router = APIRouter(prefix="/panel/menu", tags=["Menú"])
_servicio = PlatilloServicio()
MENU = "/panel/menu"
Usuario = Dict[str, Any]


def formulario_platillo(
    nombre_platillo: str = Form(""), descripcion: str = Form(""), precio: str = Form(""), id_categoria: str = Form(""),
    calorias: str = Form(""), ingredientes: str = Form(""), alergenos: str = Form(""), imagen_url: str = Form(""),
    disponible: Optional[str] = Form(None), destacado: Optional[str] = Form(None),
) -> Dict[str, Any]:
    """Recoge los campos del formulario del menú (las casillas llegan solo si están marcadas)."""
    return {
        "nombre_platillo": nombre_platillo, "descripcion": descripcion, "precio": precio, "id_categoria": id_categoria,
        "calorias": calorias, "ingredientes": ingredientes, "alergenos": alergenos, "imagen_url": imagen_url,
        "disponible": disponible is not None, "destacado": destacado is not None,
    }


def _formulario(request: Request, usuario: Usuario, platillo: Optional[dict], error: Optional[str] = None):
    return renderizar(request, "panel/menu_form.html", usuario, status_code=400 if error else 200,
                      error=error, platillo=platillo, categorias=_servicio.categorias())


@router.get("")
def listado(request: Request, usuario: Usuario = Depends(exigir_seccion("menu"))):
    return renderizar(request, "panel/menu.html", usuario, **_servicio.listado_gestion())


@router.get("/nuevo")
def vista_nuevo(request: Request, usuario: Usuario = Depends(exigir_seccion("menu"))):
    return _formulario(request, usuario, None)


@router.post("/nuevo")
def crear(request: Request, valores: Dict[str, Any] = Depends(formulario_platillo),
          usuario: Usuario = Depends(exigir_seccion("menu"))):
    return _guardar(request, usuario, valores, None)


@router.get("/{id_platillo}/editar")
def vista_editar(id_platillo: int, request: Request, usuario: Usuario = Depends(exigir_seccion("menu"))):
    try:
        platillo = _servicio.obtener_para_editar(id_platillo)
    except ErrorNegocio as error:
        return redirigir(MENU, str(error), "error")
    return _formulario(request, usuario, platillo)


@router.post("/{id_platillo}/editar")
def editar(id_platillo: int, request: Request, valores: Dict[str, Any] = Depends(formulario_platillo),
           usuario: Usuario = Depends(exigir_seccion("menu"))):
    return _guardar(request, usuario, valores, id_platillo)


@router.post("/{id_platillo}/disponibilidad")
def alternar(id_platillo: int, usuario: Usuario = Depends(exigir_seccion("menu"))):
    return resolver(lambda: _servicio.cambiar_disponibilidad(id_platillo, usuario), MENU)


@router.post("/{id_platillo}/eliminar")
def eliminar(id_platillo: int, usuario: Usuario = Depends(exigir_seccion("menu"))):
    return resolver(lambda: _servicio.eliminar(id_platillo, usuario), MENU)


def _guardar(request: Request, usuario: Usuario, valores: Dict[str, Any], id_platillo: Optional[int]):
    """Valida los datos del formulario y delega en el servicio."""
    try:
        datos = PlatilloFormulario(**valores)
        return resolver(lambda: _servicio.guardar(datos, usuario, id_platillo), MENU)
    except ValidationError as error:
        return _formulario(request, usuario, {**valores, "id_platillo": id_platillo}, mensaje_validacion(error))

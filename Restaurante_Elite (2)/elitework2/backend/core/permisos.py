"""Roles del sistema y qué secciones del panel puede usar cada uno.

Es la única fuente de verdad: las rutas lo usan para autorizar (``exigir_seccion``)
y las plantillas para mostrar el menú lateral (``enlaces_panel``).
"""

from typing import List, Tuple

ADMIN, CHEF, MESERO, CLIENTE = "admin", "chef", "mesero", "cliente"
PERSONAL = (ADMIN, CHEF, MESERO)

ETIQUETAS = {ADMIN: "Administrador", CHEF: "Chef", MESERO: "Mesero", CLIENTE: "Cliente"}

# sección -> roles autorizados
SECCIONES = {
    "inicio": PERSONAL,
    "mesas": (ADMIN, MESERO),
    "clientes": (ADMIN, MESERO),
    "reservaciones": PERSONAL,            # el chef solo consulta
    "gestion_reservas": (ADMIN, MESERO),  # confirmar / completar / cancelar
    "membresias": (ADMIN,),
    "menu": (ADMIN, CHEF),                # alta, edición y baja de platillos
    "cuentas": (ADMIN,),
    "bitacora": (ADMIN,),
}

# (sección, URL, texto) en el orden del menú lateral
ENLACES_PANEL = (
    ("inicio", "/panel", "Inicio"),
    ("mesas", "/panel/mesas", "Mesas y QR"),
    ("clientes", "/panel/clientes", "Clientes"),
    ("reservaciones", "/panel/reservaciones", "Reservaciones"),
    ("membresias", "/panel/membresias", "Membresías"),
    ("menu", "/panel/menu", "Menú"),
    ("cuentas", "/panel/cuentas", "Cuentas"),
    ("bitacora", "/panel/bitacora", "Bitácora"),
)


def puede(rol: str, seccion: str) -> bool:
    """True si el rol tiene acceso a la sección."""
    return rol in SECCIONES.get(seccion, ())


def enlaces_panel(rol: str) -> List[Tuple[str, str, str]]:
    """Enlaces del menú lateral que le corresponden a un rol."""
    return [enlace for enlace in ENLACES_PANEL if puede(rol, enlace[0])]


def etiqueta_rol(rol: str) -> str:
    """Nombre legible del rol."""
    return ETIQUETAS.get(rol, rol)

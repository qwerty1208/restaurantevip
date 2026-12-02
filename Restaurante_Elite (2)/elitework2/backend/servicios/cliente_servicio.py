"""Servicio de clientes y membresías: perfil, niveles, visitas y renovaciones."""

from datetime import date
from decimal import Decimal
from typing import Any, Dict, Optional

from backend.core.config import hoy
from backend.core.errores import ErrorNegocio
from backend.db.conexion import transaccion
from backend.repositorios.repositorio_cliente import RepositorioCliente
from backend.repositorios.repositorio_historial import RepositorioBitacora, RepositorioIngreso, RepositorioRenovacion
from backend.repositorios.repositorio_nivel import RepositorioNivel
from backend.repositorios.repositorio_reserva import RepositorioReserva
from backend.servicios import reglas_membresia as reglas

ESTADOS_FILTRO = ("", "activas", "por_vencer", "vencidas")


class ClienteServicio:
    """Reglas de negocio del programa de lealtad."""

    def __init__(self) -> None:
        self._clientes = RepositorioCliente()
        self._niveles = RepositorioNivel()
        self._reservas = RepositorioReserva()
        self._ingresos = RepositorioIngreso()
        self._renovaciones = RepositorioRenovacion()
        self._bitacora = RepositorioBitacora()

    # ------------------------------------------------------------ Vista cliente
    def resumen_cuenta(self, cliente: Dict[str, Any]) -> Dict[str, Any]:
        """Todo lo que necesita la pantalla "Mi cuenta" de un cliente."""
        visitas, id_cliente = cliente["visitas"], cliente["id_cliente"]
        with transaccion():
            siguiente = self._niveles.siguiente(visitas)
            return {
                "cliente": reglas.con_estado(cliente, hoy()),
                "niveles": self._niveles.obtener_todos("visitas_min"),
                "siguiente": siguiente,
                "faltan": siguiente["visitas_min"] - visitas if siguiente else 0,
                "progreso": reglas.progreso_hacia_siguiente(
                    visitas, cliente["nivel_visitas_min"] or 0, siguiente["visitas_min"] if siguiente else None),
                "proximas": self._reservas.de_cliente(id_cliente, ("pendiente", "confirmada")),
                "anteriores": self._reservas.de_cliente(id_cliente, ("completada", "cancelada"), ascendente=False),
                "historial": self._ingresos.de_cliente(id_cliente, 5),
            }

    # ------------------------------------------------------------ Vista admin
    def listado(self, buscar: str = "", estado: str = "") -> Dict[str, Any]:
        """Clientes filtrados + contadores de membresía + niveles (para cambiar nivel)."""
        estado = estado if estado in ESTADOS_FILTRO else ""
        dia = hoy()
        with transaccion():
            return {
                "clientes": [reglas.con_estado(c, dia) for c in self._clientes.listar(dia, buscar.strip(), estado)],
                "contadores": self._clientes.contadores(dia),
                "niveles": self._niveles.obtener_todos("visitas_min"),
            }

    def detalle(self, id_cliente: int) -> Dict[str, Any]:
        """Ficha completa de un cliente para el administrador."""
        with transaccion():
            cliente = self._clientes.obtener_detalle(id_cliente)
            if not cliente:
                raise ErrorNegocio("El cliente no existe.")
            return {
                "cliente": reglas.con_estado(cliente, hoy()),
                "reservas": self._reservas.de_cliente(id_cliente, ("pendiente", "confirmada", "completada", "cancelada"), False),
                "conteo": self._reservas.contar_por_estado(id_cliente),
                "ingresos": self._ingresos.de_cliente(id_cliente),
                "renovaciones": self._renovaciones.de_cliente(id_cliente),
            }

    # --------------------------------------------------------------- Acciones
    def registrar_visita(self, id_cliente: int, monto: Decimal) -> None:
        """Suma una visita, recalcula el nivel y guarda el consumo. Se llama al completar una reservación."""
        with transaccion():
            visitas = self._clientes.sumar_visita(id_cliente)
            nivel = self._niveles.por_visitas(visitas)
            if nivel:
                self._clientes.actualizar(id_cliente, {"id_nivel": nivel["id_nivel"]})
            self._ingresos.insertar({
                "id_cliente": id_cliente, "monto": monto,
                "beneficio_aplicado": nivel["beneficio"] if nivel else "",
            })

    def renovar(self, id_cliente: int, dias: int, admin: Dict[str, Any]) -> date:
        """Extiende la membresía, registra la renovación y la deja en la bitácora."""
        if dias not in reglas.DIAS_RENOVACION:
            raise ErrorNegocio("Selecciona una duración de renovación válida.")
        with transaccion():
            cliente = self._clientes.obtener_detalle(id_cliente)
            if not cliente:
                raise ErrorNegocio("El cliente no existe.")
            inicio, fin = reglas.nueva_vigencia(cliente["membresia_inicio"], cliente["membresia_fin"], hoy(), dias)
            self._clientes.actualizar(id_cliente, {"membresia_inicio": inicio, "membresia_fin": fin})
            self._renovaciones.insertar({
                "id_cliente": id_cliente, "dias_agregados": dias, "fecha_anterior": cliente["membresia_fin"],
                "nueva_fecha": fin, "id_admin": admin["id_usuario"],
            })
            self._anotar(admin, "Renovación de membresía",
                         f"{cliente['nombre_completo']}: +{dias} días, vence el {fin:%d/%m/%Y}")
        return fin

    def cambiar_nivel(self, id_cliente: int, id_nivel: int, admin: Dict[str, Any]) -> str:
        """Asigna un nivel manualmente y lo registra en la bitácora."""
        with transaccion():
            cliente = self._clientes.obtener_detalle(id_cliente)
            nivel = self._niveles.obtener_por_id(id_nivel)
            if not cliente or not nivel:
                raise ErrorNegocio("El cliente o el nivel no existen.")
            self._clientes.actualizar(id_cliente, {"id_nivel": id_nivel})
            self._anotar(admin, "Cambio de nivel",
                         f"{cliente['nombre_completo']}: {cliente['nombre_nivel'] or 'Sin nivel'} → {nivel['nombre_nivel']}")
        return nivel["nombre_nivel"]

    def _anotar(self, admin: Dict[str, Any], accion: str, detalle: Optional[str]) -> None:
        self._bitacora.insertar({"id_admin": admin["id_usuario"], "accion": accion, "detalle": detalle or ""})

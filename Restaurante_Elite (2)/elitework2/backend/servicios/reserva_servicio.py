"""Servicio de reservaciones: alta/edición del cliente y gestión del administrador."""

from decimal import Decimal, InvalidOperation
from typing import Any, Dict

from backend.core.errores import ErrorNegocio
from backend.db.conexion import transaccion
from backend.esquemas.reserva_esquema import ReservaCrear
from backend.repositorios.repositorio_reserva import ESTADOS, RepositorioReserva
from backend.servicios.cliente_servicio import ClienteServicio

# acción -> (estados desde los que se permite, estado destino, mensaje de éxito)
ACCIONES = {
    "confirmar": (("pendiente",), "confirmada", "Reservación confirmada."),
    "cancelar": (("pendiente", "confirmada"), "cancelada", "Reservación cancelada."),
    "completar": (("confirmada",), "completada", "Reservación completada y visita registrada."),
}


class ReservaServicio:
    """Reglas de negocio de las reservaciones."""

    def __init__(self) -> None:
        self._reservas = RepositorioReserva()
        self._clientes = ClienteServicio()

    # ---------------------------------------------------------------- Cliente
    def crear(self, id_cliente: int, datos: ReservaCrear) -> str:
        self._reservas.insertar({"id_cliente": id_cliente, **datos.model_dump()})
        return "Reservación creada. Quedó pendiente de confirmación."

    def obtener_editable(self, id_reserva: int, id_cliente: int) -> Dict[str, Any]:
        """Reservación del cliente que aún puede editarse (pendiente)."""
        reserva = self._reservas.obtener_por_id(id_reserva)
        if not reserva or reserva["id_cliente"] != id_cliente:
            raise ErrorNegocio("La reservación no existe.")
        if reserva["estado"] != "pendiente":
            raise ErrorNegocio("Solo puedes editar reservaciones pendientes.")
        return reserva

    def editar(self, id_reserva: int, id_cliente: int, datos: ReservaCrear) -> str:
        if not self._reservas.editar_pendiente(id_reserva, id_cliente, datos.model_dump()):
            raise ErrorNegocio("Solo puedes editar reservaciones pendientes.")
        return "Reservación actualizada."

    def cancelar_propia(self, id_reserva: int, id_cliente: int) -> str:
        reserva = self._reservas.obtener_por_id(id_reserva)
        if not reserva or reserva["id_cliente"] != id_cliente:
            raise ErrorNegocio("La reservación no existe.")
        return self.aplicar_accion(id_reserva, "cancelar")

    # ------------------------------------------------------------------ Admin
    def listado(self, estado: str = "", buscar: str = "") -> Dict[str, Any]:
        estado = estado if estado in ESTADOS else ""
        with transaccion():
            return {"reservas": self._reservas.listar(estado, buscar.strip()),
                    "conteo": self._reservas.contar_por_estado()}

    def aplicar_accion(self, id_reserva: int, accion: str, monto: str = "") -> str:
        """Confirma, cancela o completa una reservación. Las transiciones son atómicas."""
        desde, hasta, mensaje = ACCIONES[accion]
        consumo = self._parsear_monto(monto) if accion == "completar" else None
        with transaccion():
            reserva = self._reservas.cambiar_estado(id_reserva, desde, hasta, consumo)
            if not reserva:
                actual = self._reservas.obtener_por_id(id_reserva)
                raise ErrorNegocio("La reservación no existe." if not actual
                                   else f"No se puede {accion} una reservación {actual['estado']}.")
            if accion == "completar":
                self._clientes.registrar_visita(reserva["id_cliente"], reserva["monto_consumo"])
        return mensaje

    @staticmethod
    def _parsear_monto(texto: str) -> Decimal:
        try:
            monto = Decimal(texto.strip() or "0")
        except InvalidOperation:
            raise ErrorNegocio("El monto de consumo no es válido.")
        if not monto.is_finite() or not 0 <= monto < 10**8:
            raise ErrorNegocio("El monto de consumo no es válido.")
        return monto

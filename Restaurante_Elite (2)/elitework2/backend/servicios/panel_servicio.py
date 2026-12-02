"""Servicio del panel de administración: indicadores, cuentas y bitácora."""

from datetime import timedelta
from typing import Any, Dict

from backend.core.config import hoy
from backend.db.conexion import transaccion
from backend.repositorios.repositorio_cliente import RepositorioCliente
from backend.repositorios.repositorio_historial import RepositorioBitacora
from backend.repositorios.repositorio_platillo import RepositorioPlatillo
from backend.repositorios.repositorio_reserva import RepositorioReserva
from backend.repositorios.repositorio_usuario import RepositorioUsuario
from backend.servicios.reglas_membresia import con_estado


class PanelServicio:
    """Datos agregados para las pantallas del administrador."""

    def __init__(self) -> None:
        self._clientes = RepositorioCliente()
        self._reservas = RepositorioReserva()
        self._usuarios = RepositorioUsuario()
        self._bitacora = RepositorioBitacora()
        self._platillos = RepositorioPlatillo()

    def inicio(self) -> Dict[str, Any]:
        """Indicadores del dashboard (todo en una sola conexión)."""
        dia = hoy()
        with transaccion():
            return {
                "clientes": self._clientes.contadores(dia),
                "reservas": self._reservas.contar_por_estado(),
                "reservas_hoy": self._reservas.de_fecha(dia),
                "recientes": self._reservas.recientes(6),
                "por_vencer": [con_estado(c, dia) for c in self._clientes.proximos_a_vencer(dia)],
                "top": self._clientes.con_mas_visitas(5),
                "bitacora": self._bitacora.recientes(5),
            }

    def inicio_cocina(self) -> Dict[str, Any]:
        """Tablero del chef: servicio de hoy, notas de los próximos días y estado del menú."""
        dia = hoy()
        with transaccion():
            proximas = self._reservas.activas_entre(dia, dia + timedelta(days=6))
            hoy_lista = [r for r in proximas if r["fecha"] == dia]
            return {
                "reservas_hoy": hoy_lista,
                "comensales_hoy": sum(r["comensales"] for r in hoy_lista),
                "con_notas": [r for r in proximas if r["notas"]],
                "menu": self._platillos.contadores(),
            }

    def inicio_servicio(self) -> Dict[str, Any]:
        """Tablero del mesero: reservaciones de hoy y las pendientes de confirmar."""
        dia = hoy()
        with transaccion():
            return {
                "reservas_hoy": self._reservas.activas_entre(dia, dia),
                "pendientes": self._reservas.listar("pendiente")[:10],
                "conteo": self._reservas.contar_por_estado(),
            }

    def cuentas(self, buscar: str = "") -> Dict[str, Any]:
        with transaccion():
            return {"cuentas": self._usuarios.buscar(buscar.strip()), "contadores": self._usuarios.contadores()}

    def bitacora(self) -> Dict[str, Any]:
        return {"registros": self._bitacora.recientes(100)}

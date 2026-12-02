"""Módulo de capa de servicio para la gestión de Platillos.

Aplica las reglas de negocio y coordina las operaciones entre los controladores y los
repositorios. Hay dos "caras": la API pública (lanza HTTPException) y la gestión desde
el panel (lanza ErrorNegocio, que los controladores muestran como aviso).
"""

from typing import Any, Dict, List

from fastapi import HTTPException, status

from backend.core.errores import ErrorNegocio
from backend.db.conexion import transaccion
from backend.esquemas.platillo_esquema import PlatilloCrear, PlatilloFormulario, PlatilloRespuesta
from backend.repositorios.repositorio_historial import RepositorioBitacora
from backend.repositorios.repositorio_platillo import RepositorioCategoria, RepositorioPlatillo


class PlatilloServicio:
    """Servicio con la lógica de negocio para platillos."""

    def __init__(self) -> None:
        self._repositorio = RepositorioPlatillo()
        self._categorias = RepositorioCategoria()
        self._bitacora = RepositorioBitacora()

    # ------------------------------------------------------------- API pública
    def listar_platillos_disponibles(self, solo_destacados: bool = False) -> List[PlatilloRespuesta]:
        """Platillos disponibles (opcionalmente solo los destacados) como DTOs de respuesta."""
        registros = self._repositorio.obtener_disponibles(solo_destacados)
        return [PlatilloRespuesta(**reg) for reg in registros]

    def obtener_platillo_por_id(self, id_platillo: int) -> PlatilloRespuesta:
        """Recupera un platillo por ID o lanza 404 si no existe."""
        registro = self._repositorio.obtener_con_categoria(id_platillo)
        if not registro:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Platillo con ID {id_platillo} no fue encontrado.",
            )
        return PlatilloRespuesta(**registro)

    def registrar_platillo(self, datos: PlatilloCrear) -> PlatilloRespuesta:
        """Registra un nuevo platillo (API JSON)."""
        registro_creado = self._repositorio.insertar(datos.model_dump())
        return self.obtener_platillo_por_id(registro_creado["id_platillo"])

    # --------------------------------------------------------- Gestión del panel
    def listado_gestion(self) -> Dict[str, Any]:
        """Todos los platillos (también los agotados) y sus totales."""
        with transaccion():
            return {"platillos": self._repositorio.listar_todos(), "contadores": self._repositorio.contadores()}

    def categorias(self) -> List[Dict[str, Any]]:
        return self._categorias.activas()

    def obtener_para_editar(self, id_platillo: int) -> Dict[str, Any]:
        registro = self._repositorio.obtener_por_id(id_platillo)
        if not registro:
            raise ErrorNegocio("El platillo no existe.")
        return registro

    def guardar(self, datos: PlatilloFormulario, actor: Dict[str, Any], id_platillo: int = None) -> str:
        """Crea (id_platillo=None) o actualiza un platillo y lo deja en la bitácora."""
        with transaccion():
            if not self._categorias.obtener_por_id(datos.id_categoria):
                raise ErrorNegocio("La categoría seleccionada no existe.")
            valores = datos.model_dump()
            if id_platillo is None:
                self._repositorio.insertar(valores)
                accion, mensaje = "Platillo creado", f"«{datos.nombre_platillo}» se agregó al menú."
            else:
                if not self._repositorio.actualizar(id_platillo, valores):
                    raise ErrorNegocio("El platillo no existe.")
                accion, mensaje = "Platillo editado", f"«{datos.nombre_platillo}» se actualizó."
            self._anotar(actor, accion, datos.nombre_platillo)
        return mensaje

    def cambiar_disponibilidad(self, id_platillo: int, actor: Dict[str, Any]) -> str:
        """Marca un platillo como agotado o disponible."""
        with transaccion():
            platillo = self._repositorio.alternar_disponibilidad(id_platillo)
            if not platillo:
                raise ErrorNegocio("El platillo no existe.")
            estado = "disponible" if platillo["disponible"] else "agotado"
            self._anotar(actor, "Disponibilidad de platillo", f"{platillo['nombre_platillo']}: {estado}")
        return f"«{platillo['nombre_platillo']}» ahora está {estado}."

    def eliminar(self, id_platillo: int, actor: Dict[str, Any]) -> str:
        """Elimina un platillo del menú."""
        with transaccion():
            platillo = self._repositorio.obtener_por_id(id_platillo)
            if not platillo:
                raise ErrorNegocio("El platillo no existe.")
            self._repositorio.eliminar_por_id(id_platillo)
            self._anotar(actor, "Platillo eliminado", platillo["nombre_platillo"])
        return f"«{platillo['nombre_platillo']}» se eliminó del menú."

    def _anotar(self, actor: Dict[str, Any], accion: str, detalle: str) -> None:
        self._bitacora.insertar({"id_admin": actor["id_usuario"], "accion": accion, "detalle": detalle})

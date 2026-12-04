"""Repositorio de Usuarios (siempre con el nombre de su rol)."""

from typing import Any, Dict, List, Optional

from backend.db.conexion import consultar, consultar_uno
from backend.repositorios.repositorio_base import RepositorioBase

_CON_ROL = "SELECT u.*, r.nombre_rol FROM usuarios u JOIN roles r USING (id_rol)"


class RepositorioUsuario(RepositorioBase):
    """Consultas sobre ``usuarios`` y ``roles``."""

    def __init__(self) -> None:
        super().__init__("usuarios", "id_usuario")

    def id_rol(self, nombre_rol: str) -> Optional[int]:
        """Id del rol por nombre ('admin', 'chef', 'mesero' o 'cliente'); None si no existe."""
        fila = consultar_uno("SELECT id_rol FROM roles WHERE nombre_rol = %s", (nombre_rol,))
        return fila["id_rol"] if fila else None

    def obtener_con_rol(self, id_usuario: int) -> Optional[Dict[str, Any]]:
        return consultar_uno(f"{_CON_ROL} WHERE u.id_usuario = %s", (id_usuario,))

    def obtener_por_correo(self, correo: str) -> Optional[Dict[str, Any]]:
        return consultar_uno(f"{_CON_ROL} WHERE u.correo_electronico = %s", (correo.lower(),))

    def buscar(self, texto: str = "") -> List[Dict[str, Any]]:
        """Usuarios cuyo nombre o correo contienen el texto."""
        patron = f"%{texto}%"
        return consultar(
            f"{_CON_ROL} WHERE u.nombre_completo ILIKE %s OR u.correo_electronico ILIKE %s "
            "ORDER BY u.fecha_creacion DESC", (patron, patron))

    def contadores(self) -> Dict[str, int]:
        return consultar_uno("""
            SELECT COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE r.nombre_rol <> 'cliente') AS personal,
                   COUNT(*) FILTER (WHERE r.nombre_rol = 'cliente') AS clientes,
                   COUNT(*) FILTER (WHERE u.activo) AS activos
            FROM usuarios u JOIN roles r USING (id_rol)""")

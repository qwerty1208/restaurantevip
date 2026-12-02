"""Repositorio base genérico: CRUD reutilizable por herencia.

Las clases hijas solo declaran su tabla y añaden consultas específicas.
Los nombres de tabla/columna se componen con ``sql.Identifier`` (nunca texto
del usuario) y los valores siempre viajan como parámetros.
"""

from typing import Any, Dict, List, Optional

from psycopg2 import sql

from backend.db.conexion import consultar, consultar_uno, ejecutar


class RepositorioBase:
    """Operaciones CRUD comunes sobre una tabla con llave primaria simple."""

    def __init__(self, nombre_tabla: str, llave_primaria: str) -> None:
        self._tabla = sql.Identifier(nombre_tabla)
        self._llave = sql.Identifier(llave_primaria)

    def obtener_todos(self, ordenar_por: Optional[str] = None) -> List[Dict[str, Any]]:
        """Devuelve todos los registros, opcionalmente ordenados por una columna."""
        orden = sql.SQL(" ORDER BY {}").format(sql.Identifier(ordenar_por)) if ordenar_por else sql.SQL("")
        return consultar(sql.SQL("SELECT * FROM {}{}").format(self._tabla, orden))

    def obtener_por_id(self, id_registro: int) -> Optional[Dict[str, Any]]:
        """Devuelve el registro con ese id o None."""
        consulta = sql.SQL("SELECT * FROM {} WHERE {} = %s").format(self._tabla, self._llave)
        return consultar_uno(consulta, (id_registro,))

    def insertar(self, datos: Dict[str, Any]) -> Dict[str, Any]:
        """Inserta un registro y lo devuelve completo (incluido su id)."""
        columnas = sql.SQL(", ").join(map(sql.Identifier, datos))
        valores = sql.SQL(", ").join(sql.Placeholder() * len(datos))
        consulta = sql.SQL("INSERT INTO {} ({}) VALUES ({}) RETURNING *").format(self._tabla, columnas, valores)
        return consultar_uno(consulta, list(datos.values()))

    def actualizar(self, id_registro: int, datos: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Actualiza solo las columnas indicadas y devuelve el registro resultante."""
        asignaciones = sql.SQL(", ").join(sql.SQL("{} = %s").format(sql.Identifier(c)) for c in datos)
        consulta = sql.SQL("UPDATE {} SET {} WHERE {} = %s RETURNING *").format(self._tabla, asignaciones, self._llave)
        return consultar_uno(consulta, [*datos.values(), id_registro])

    def eliminar_por_id(self, id_registro: int) -> bool:
        """Elimina el registro; devuelve True si existía."""
        consulta = sql.SQL("DELETE FROM {} WHERE {} = %s").format(self._tabla, self._llave)
        return ejecutar(consulta, (id_registro,)) > 0

"""Crea (o actualiza el rol de) un usuario del personal. Es idempotente.

Uso: ``python -m backend.db.crear_admin correo "Nombre" contraseña [rol]``  (rol: admin, chef o mesero; por defecto admin)
o con variables de entorno ADMIN_CORREO, ADMIN_NOMBRE y ADMIN_CONTRASENA
(si faltan, no hace nada: pensado para ejecutarse en cada despliegue).
"""

import os
import sys

from backend.core.seguridad import hashear_contrasena
from backend.db.conexion import transaccion
from backend.repositorios.repositorio_usuario import RepositorioUsuario


def crear_admin(correo: str, nombre: str, contrasena: str, rol: str = "admin") -> None:
    usuarios = RepositorioUsuario()
    with transaccion():
        id_rol = usuarios.id_rol(rol)
        if not id_rol:
            raise SystemExit(f"El rol '{rol}' no existe. Ejecuta primero: python -m backend.db.ejecutor_scripts")
        existente = usuarios.obtener_por_correo(correo)
        if existente:
            usuarios.actualizar(existente["id_usuario"], {"id_rol": id_rol})
        else:
            usuarios.insertar({
                "nombre_completo": nombre, "correo_electronico": correo.lower(),
                "contrasena_hash": hashear_contrasena(contrasena), "id_rol": id_rol,
            })
    print(f"Usuario listo: {correo} ({rol})")


if __name__ == "__main__":
    argumentos = sys.argv[1:5] or [os.getenv("ADMIN_CORREO"), os.getenv("ADMIN_NOMBRE", "Administrador"), os.getenv("ADMIN_CONTRASENA")]
    if len(argumentos) in (3, 4) and all(argumentos):
        crear_admin(*argumentos)
    else:
        print("Sin credenciales de administrador: no se hizo nada.")

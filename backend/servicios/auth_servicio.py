"""Servicio de autenticación: registro de clientes e inicio de sesión."""

from datetime import datetime, timedelta, timezone
from typing import Any, Dict

from psycopg2.errors import UniqueViolation

from backend.core.config import hoy
from backend.core.errores import ErrorNegocio
from backend.core.seguridad import HASH_FALSO, hashear_contrasena, verificar_contrasena
from backend.db.conexion import transaccion
from backend.esquemas.auth_esquema import UsuarioPersonal, UsuarioRegistro
from backend.repositorios.repositorio_historial import RepositorioBitacora
from backend.repositorios.repositorio_cliente import RepositorioCliente
from backend.repositorios.repositorio_nivel import RepositorioNivel
from backend.repositorios.repositorio_usuario import RepositorioUsuario
from backend.servicios.reglas_membresia import DIAS_MEMBRESIA_INICIAL


class AuthServicio:
    """Registra clientes (usuario + perfil + membresía inicial) y valida credenciales."""

    def __init__(self) -> None:
        self._usuarios = RepositorioUsuario()
        self._clientes = RepositorioCliente()
        self._niveles = RepositorioNivel()
        self._bitacora = RepositorioBitacora()

    def registrar(self, datos: UsuarioRegistro) -> Dict[str, Any]:
        """Crea el usuario con rol cliente y su perfil en nivel inicial, de forma atómica."""
        try:
            with transaccion():
                if self._usuarios.obtener_por_correo(datos.correo_electronico):
                    raise ErrorNegocio("Ya existe una cuenta con ese correo.")
                usuario = self._usuarios.insertar({
                    "nombre_completo": datos.nombre_completo,
                    "correo_electronico": datos.correo_electronico,
                    "contrasena_hash": hashear_contrasena(datos.contrasena),
                    "id_rol": self._id_rol("cliente"),
                })
                nivel = self._niveles.por_visitas(0)
                inicio = hoy()
                self._clientes.insertar({
                    "id_usuario": usuario["id_usuario"],
                    "telefono": datos.telefono,
                    "id_nivel": nivel["id_nivel"] if nivel else None,
                    "membresia_inicio": inicio,
                    "membresia_fin": inicio + timedelta(days=DIAS_MEMBRESIA_INICIAL),
                })
        except UniqueViolation:  # dos registros simultáneos con el mismo correo
            raise ErrorNegocio("Ya existe una cuenta con ese correo.")
        return usuario

    def autenticar(self, correo: str, contrasena: str) -> Dict[str, Any]:
        """Valida credenciales; el mensaje de error es el mismo para cualquier causa."""
        usuario = self._usuarios.obtener_por_correo(correo.strip())
        # Se verifica siempre un hash para que el tiempo de respuesta no revele si el correo existe.
        valida = verificar_contrasena(contrasena, usuario["contrasena_hash"] if usuario else HASH_FALSO)
        if not (usuario and valida and usuario["activo"]):
            raise ErrorNegocio("Correo o contraseña incorrectos.")
        self._usuarios.actualizar(usuario["id_usuario"], {"ultimo_acceso": datetime.now(timezone.utc)})
        return usuario

    # --------------------------------------------------------- Administración
    def crear_personal(self, datos: UsuarioPersonal, admin: Dict[str, Any]) -> str:
        """Un administrador crea una cuenta de administrador, chef o mesero."""
        try:
            with transaccion():
                if self._usuarios.obtener_por_correo(datos.correo_electronico):
                    raise ErrorNegocio("Ya existe una cuenta con ese correo.")
                self._usuarios.insertar({
                    "nombre_completo": datos.nombre_completo,
                    "correo_electronico": datos.correo_electronico,
                    "contrasena_hash": hashear_contrasena(datos.contrasena),
                    "id_rol": self._id_rol(datos.rol),
                })
                self._bitacora.insertar({
                    "id_admin": admin["id_usuario"], "accion": "Alta de personal",
                    "detalle": f"{datos.nombre_completo} ({datos.rol})",
                })
        except UniqueViolation:
            raise ErrorNegocio("Ya existe una cuenta con ese correo.")
        return f"Cuenta de {datos.rol} creada para {datos.nombre_completo}."

    def cambiar_estado(self, id_usuario: int, activo: bool, admin: Dict[str, Any]) -> str:
        """Activa o desactiva una cuenta (un administrador no puede desactivarse a sí mismo)."""
        if id_usuario == admin["id_usuario"] and not activo:
            raise ErrorNegocio("No puedes desactivar tu propia cuenta.")
        with transaccion():
            usuario = self._usuarios.obtener_por_id(id_usuario)
            if not usuario:
                raise ErrorNegocio("La cuenta no existe.")
            self._usuarios.actualizar(id_usuario, {"activo": activo})
            self._bitacora.insertar({
                "id_admin": admin["id_usuario"], "accion": "Cuenta activada" if activo else "Cuenta desactivada",
                "detalle": usuario["nombre_completo"],
            })
        return f"Cuenta de {usuario['nombre_completo']} {'activada' if activo else 'desactivada'}."

    def _id_rol(self, nombre: str) -> int:
        id_rol = self._usuarios.id_rol(nombre)
        if not id_rol:
            raise ErrorNegocio("Faltan los roles en la base de datos. Ejecuta: python -m backend.db.ejecutor_scripts")
        return id_rol

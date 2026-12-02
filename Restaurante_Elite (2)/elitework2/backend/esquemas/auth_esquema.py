"""Esquemas de autenticación. Los mensajes de error están en español para mostrarse al usuario."""

import re

from pydantic import BaseModel, field_validator, model_validator

from backend.core.permisos import PERSONAL

_CORREO = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class UsuarioBase(BaseModel):
    """Datos que identifican a un usuario."""

    nombre_completo: str
    correo_electronico: str

    @field_validator("nombre_completo")
    @classmethod
    def validar_nombre(cls, valor: str) -> str:
        valor = valor.strip()
        if not 2 <= len(valor) <= 150:
            raise ValueError("El nombre debe tener entre 2 y 150 caracteres.")
        return valor

    @field_validator("correo_electronico")
    @classmethod
    def validar_correo(cls, valor: str) -> str:
        valor = valor.strip().lower()
        if len(valor) > 100 or not _CORREO.match(valor):
            raise ValueError("Ingresa un correo electrónico válido.")
        return valor


class UsuarioRegistro(UsuarioBase):
    """Datos del formulario de registro de un nuevo cliente."""

    telefono: str
    contrasena: str
    confirmar_contrasena: str

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, valor: str) -> str:
        limpio = re.sub(r"[\s\-()]", "", valor)
        if not re.fullmatch(r"\+?\d{8,15}", limpio):
            raise ValueError("Ingresa un teléfono válido (8 a 15 dígitos).")
        return limpio

    @model_validator(mode="after")
    def validar_contrasena(self) -> "UsuarioRegistro":
        if not 8 <= len(self.contrasena) <= 128:
            raise ValueError("La contraseña debe tener entre 8 y 128 caracteres.")
        if self.contrasena != self.confirmar_contrasena:
            raise ValueError("Las contraseñas no coinciden.")
        return self


class UsuarioPersonal(UsuarioBase):
    """Cuenta de personal (administrador, chef o mesero) creada por un administrador."""

    contrasena: str
    rol: str

    @field_validator("rol")
    @classmethod
    def validar_rol(cls, valor: str) -> str:
        if valor not in PERSONAL:
            raise ValueError("Selecciona un rol válido.")
        return valor

    @field_validator("contrasena")
    @classmethod
    def validar_contrasena(cls, valor: str) -> str:
        if not 8 <= len(valor) <= 128:
            raise ValueError("La contraseña debe tener entre 8 y 128 caracteres.")
        return valor

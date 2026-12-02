"""Contraseñas y tokens de sesión, solo con la librería estándar.

* Contraseñas: PBKDF2-SHA256 en formato compatible con Django
  (``pbkdf2_sha256$iteraciones$sal$hash``), por lo que los hashes de usuarios
  existentes del proyecto Django siguen siendo válidos.
* Sesión: token firmado HS256 con formato JWT, enviado en una cookie HttpOnly.
"""

import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Optional

from backend.core.config import SECRET_KEY, SESION_HORAS

ITERACIONES = 600_000


# ---------------------------------------------------------------- Contraseñas
def _derivar(contrasena: str, sal: str, iteraciones: int) -> str:
    resumen = hashlib.pbkdf2_hmac("sha256", contrasena.encode(), sal.encode(), iteraciones)
    return base64.b64encode(resumen).decode()


def hashear_contrasena(contrasena: str) -> str:
    """Genera el hash con sal aleatoria de una contraseña."""
    sal = secrets.token_hex(8)
    return f"pbkdf2_sha256${ITERACIONES}${sal}${_derivar(contrasena, sal, ITERACIONES)}"


def verificar_contrasena(contrasena: str, almacenado: str) -> bool:
    """Compara una contraseña contra su hash en tiempo constante."""
    try:
        algoritmo, iteraciones, sal, esperado = almacenado.split("$", 3)
        if algoritmo != "pbkdf2_sha256":
            return False
        return hmac.compare_digest(_derivar(contrasena, sal, int(iteraciones)), esperado)
    except ValueError:
        return False


HASH_FALSO = hashear_contrasena("contrasena-inexistente")  # iguala tiempos si el correo no existe


# ------------------------------------------------------------------- Tokens
def _b64(datos: bytes) -> str:
    return base64.urlsafe_b64encode(datos).rstrip(b"=").decode()


def _firma(mensaje: str) -> str:
    return _b64(hmac.new(SECRET_KEY.encode(), mensaje.encode(), hashlib.sha256).digest())


def crear_token(id_usuario: int) -> str:
    """Crea un token firmado que expira en SESION_HORAS horas."""
    cabecera = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    carga = _b64(json.dumps({"sub": str(id_usuario), "exp": int(time.time()) + SESION_HORAS * 3600}).encode())
    return f"{cabecera}.{carga}.{_firma(f'{cabecera}.{carga}')}"


def leer_token(token: Optional[str]) -> Optional[int]:
    """Devuelve el id de usuario si el token es válido y no ha expirado; si no, None."""
    try:
        cabecera, carga, firma = token.split(".")
        if not hmac.compare_digest(firma, _firma(f"{cabecera}.{carga}")):
            return None
        datos = json.loads(base64.urlsafe_b64decode(carga + "=" * (-len(carga) % 4)))
        return int(datos["sub"]) if datos["exp"] > time.time() else None
    except (AttributeError, ValueError, KeyError, TypeError):
        return None

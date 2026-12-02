"""Errores de negocio y utilidades para mostrarlos al usuario."""


class ErrorNegocio(Exception):
    """Regla de negocio incumplida. El mensaje se muestra tal cual al usuario."""


def mensaje_validacion(error) -> str:
    """Convierte un ValidationError de Pydantic en un mensaje legible en español.

    Solo se muestran los mensajes que escribimos nosotros (ValueError); cualquier
    otro fallo de tipo (fecha mal formada, etc.) usa un mensaje genérico.
    """
    mensaje = error.errors()[0]["msg"]
    prefijo = "Value error, "
    return mensaje[len(prefijo):] if mensaje.startswith(prefijo) else "Revisa los datos del formulario."

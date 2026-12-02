"""Módulo de esquemas Pydantic para la entidad Platillo.

Aplica herencia de clases para separar la validación de creación, formulario y respuesta.
"""

from decimal import Decimal, InvalidOperation
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PlatilloBase(BaseModel):
    """Esquema base con los atributos compartidos de un platillo."""

    nombre_platillo: str = Field(
        ..., max_length=120, description="Nombre comercial del platillo"
    )
    descripcion: Optional[str] = Field(
        None, description="Descripción detallada del platillo"
    )
    precio: Decimal = Field(
        ..., ge=0, description="Precio unitario en pesos mexicanos"
    )
    id_categoria: int = Field(
        ..., description="Identificador de la categoría a la que pertenece"
    )
    calorias: int = Field(
        0, ge=0, description="Aporte calórico en kilocalorías"
    )
    ingredientes: Optional[str] = Field(
        None, description="Lista de ingredientes separados por comas"
    )
    alergenos: Optional[str] = Field(
        None, description="Alérgenos conocidos (ej. Gluten, Lácteos)"
    )
    disponible: bool = Field(
        True, description="Estatus de disponibilidad en menú"
    )
    destacado: bool = Field(
        False, description="Si aparece entre los platos destacados de la portada"
    )
    imagen_url: Optional[str] = Field(
        None, description="Ruta o URL de la imagen del platillo"
    )


class PlatilloCrear(PlatilloBase):
    """Esquema para la creación de un nuevo platillo en el sistema (API JSON)."""

    pass


class PlatilloFormulario(PlatilloBase):
    """Platillo capturado por el chef o el administrador en el panel.

    Los validadores corren antes de la conversión de tipos para dar mensajes en español.
    """

    @field_validator("nombre_platillo", mode="before")
    @classmethod
    def validar_nombre(cls, valor) -> str:
        valor = str(valor or "").strip()
        if not 2 <= len(valor) <= 120:
            raise ValueError("El nombre debe tener entre 2 y 120 caracteres.")
        return valor

    @field_validator("precio", mode="before")
    @classmethod
    def validar_precio(cls, valor) -> Decimal:
        try:
            numero = Decimal(str(valor).strip().replace(",", ""))
        except InvalidOperation:
            raise ValueError("Ingresa un precio válido.")
        if not numero.is_finite() or not 0 < numero < 100000:
            raise ValueError("El precio debe ser mayor a 0 y menor a 100,000.")
        return numero.quantize(Decimal("0.01"))

    @field_validator("calorias", mode="before")
    @classmethod
    def validar_calorias(cls, valor) -> int:
        texto = str(valor if valor is not None else "").strip()
        if not texto:
            return 0
        if not texto.isdigit() or int(texto) > 5000:
            raise ValueError("Las calorías deben ser un número entre 0 y 5000.")
        return int(texto)

    @field_validator("descripcion", "ingredientes", "alergenos", mode="before")
    @classmethod
    def limpiar_texto(cls, valor) -> Optional[str]:
        texto = str(valor or "").strip()
        if len(texto) > 1000:
            raise ValueError("Los textos no pueden exceder 1000 caracteres.")
        return texto or None

    @field_validator("imagen_url", mode="before")
    @classmethod
    def validar_imagen(cls, valor) -> Optional[str]:
        texto = str(valor or "").strip()
        if not texto:
            return None
        if len(texto) > 255 or not texto.startswith(("/static/", "http://", "https://")):
            raise ValueError("La imagen debe ser una dirección http(s) o una ruta que empiece con /static/.")
        return texto


class PlatilloRespuesta(PlatilloBase):
    """Esquema de respuesta devuelto por la API al consultar un platillo."""

    model_config = ConfigDict(from_attributes=True)

    id_platillo: int
    categoria: Optional[str] = None

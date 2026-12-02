"""Pruebas de las reglas puras de membresía y de seguridad (no requieren base de datos)."""

import base64
import unittest
from datetime import date, timedelta

from backend.core import seguridad
from backend.servicios import reglas_membresia as reglas

HOY = date(2026, 11, 23)


class PruebasReglasMembresia(unittest.TestCase):
    def test_estado_sin_membresia(self):
        self.assertEqual(reglas.estado_membresia(None, HOY), "SIN MEMBRESÍA")

    def test_estado_vencida(self):
        self.assertEqual(reglas.estado_membresia(HOY - timedelta(days=1), HOY), "VENCIDA")

    def test_estado_vence_hoy_sigue_vigente(self):
        self.assertEqual(reglas.estado_membresia(HOY, HOY), "POR VENCER")

    def test_estado_por_vencer_limite_30_dias(self):
        self.assertEqual(reglas.estado_membresia(HOY + timedelta(days=30), HOY), "POR VENCER")
        self.assertEqual(reglas.estado_membresia(HOY + timedelta(days=31), HOY), "ACTIVA")

    def test_dias_restantes_nunca_negativos(self):
        self.assertEqual(reglas.dias_restantes(HOY - timedelta(days=5), HOY), 0)
        self.assertEqual(reglas.dias_restantes(None, HOY), 0)
        self.assertEqual(reglas.dias_restantes(HOY + timedelta(days=10), HOY), 10)

    def test_progreso(self):
        self.assertEqual(reglas.progreso_hacia_siguiente(3, 0, 6), 50)
        self.assertEqual(reglas.progreso_hacia_siguiente(9, 6, 16), 30)
        self.assertEqual(reglas.progreso_hacia_siguiente(20, 16, None), 100)  # nivel máximo
        self.assertEqual(reglas.progreso_hacia_siguiente(0, 0, 0), 100)       # tramo inválido

    def test_renovacion_suma_desde_fin_si_esta_vigente(self):
        inicio, fin = reglas.nueva_vigencia(date(2026, 1, 1), HOY + timedelta(days=10), HOY, 30)
        self.assertEqual(inicio, date(2026, 1, 1))
        self.assertEqual(fin, HOY + timedelta(days=40))

    def test_renovacion_suma_desde_hoy_si_vencio_o_no_existe(self):
        self.assertEqual(reglas.nueva_vigencia(None, HOY - timedelta(days=90), HOY, 90), (HOY, HOY + timedelta(days=90)))
        self.assertEqual(reglas.nueva_vigencia(None, None, HOY, 30)[1], HOY + timedelta(days=30))

    def test_con_estado_no_modifica_el_original(self):
        original = {"membresia_fin": HOY + timedelta(days=5)}
        resultado = reglas.con_estado(original, HOY)
        self.assertEqual((resultado["estado"], resultado["dias"]), ("POR VENCER", 5))
        self.assertNotIn("estado", original)


class PruebasSeguridad(unittest.TestCase):
    def test_hash_y_verificacion(self):
        almacenado = seguridad.hashear_contrasena("Secreta123")
        self.assertTrue(almacenado.startswith("pbkdf2_sha256$"))
        self.assertTrue(seguridad.verificar_contrasena("Secreta123", almacenado))
        self.assertFalse(seguridad.verificar_contrasena("otra", almacenado))

    def test_pbkdf2_vector_conocido(self):
        # Vector estándar PBKDF2-HMAC-SHA256 (password / salt / 1 iteración), independiente de nuestro código.
        esperado_hex = "120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b"
        esperado = base64.b64encode(bytes.fromhex(esperado_hex)).decode()
        self.assertEqual(seguridad._derivar("password", "salt", 1), esperado)
        # Con ese algoritmo, un hash con formato de Django se acepta tal cual:
        self.assertTrue(seguridad.verificar_contrasena("password", f"pbkdf2_sha256$1$salt${esperado}"))

    def test_hash_invalido_no_lanza_error(self):
        for basura in ("", "texto", "md5$1$a$b", "pbkdf2_sha256$no_numero$a$b"):
            self.assertFalse(seguridad.verificar_contrasena("x", basura))

    def test_token_valido(self):
        self.assertEqual(seguridad.leer_token(seguridad.crear_token(42)), 42)

    def test_token_manipulado_o_basura(self):
        cabecera, carga, firma = seguridad.crear_token(1).split(".")
        self.assertIsNone(seguridad.leer_token(f"{cabecera}.{carga}.{firma[:-2]}xx"))
        self.assertIsNone(seguridad.leer_token(f"{cabecera}.{seguridad._b64(b'{}')}.{firma}"))
        for basura in (None, "", "a.b", "a.b.c", "....."):
            self.assertIsNone(seguridad.leer_token(basura))

    def test_token_expirado(self):
        original = seguridad.SESION_HORAS
        seguridad.SESION_HORAS = -1
        try:
            self.assertIsNone(seguridad.leer_token(seguridad.crear_token(1)))
        finally:
            seguridad.SESION_HORAS = original


if __name__ == "__main__":
    unittest.main()

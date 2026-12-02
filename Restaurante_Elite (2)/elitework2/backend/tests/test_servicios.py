"""Pruebas de la lógica de negocio de los servicios con repositorios en memoria (sin base de datos).

Si psycopg2 / pydantic no están instalados (p. ej. en un entorno de CI mínimo) se sustituyen por
stubs; si lo están, se usan las librerías reales.
"""

import sys
import types
import unittest
from contextlib import contextmanager
from datetime import timedelta
from decimal import Decimal
from types import SimpleNamespace
from unittest import mock

def _es_stub(nombre):
    return getattr(sys.modules[nombre], "_stub", False)


for nombre in ("psycopg2", "psycopg2.extras", "psycopg2.sql", "psycopg2.errors", "pydantic", "fastapi"):
    try:
        __import__(nombre)
    except ImportError:
        modulo = types.ModuleType(nombre)
        modulo._stub = True
        modulo.__getattr__ = lambda atributo: mock.MagicMock()
        sys.modules[nombre] = modulo

if _es_stub("psycopg2.errors"):
    sys.modules["psycopg2.errors"].UniqueViolation = type("UniqueViolation", (Exception,), {})
if _es_stub("pydantic"):
    sys.modules["pydantic"].BaseModel = object
    sys.modules["pydantic"].field_validator = lambda *a, **k: (lambda f: f)
    sys.modules["pydantic"].model_validator = lambda *a, **k: (lambda f: f)
if _es_stub("fastapi"):
    sys.modules["fastapi"].HTTPException = type("HTTPException", (Exception,), {
        "__init__": lambda self, status_code=500, detail="": setattr(self, "detail", detail) or setattr(self, "status_code", status_code)})
    sys.modules["fastapi"].status = types.SimpleNamespace(HTTP_404_NOT_FOUND=404, HTTP_201_CREATED=201)

from backend.core.config import hoy  # noqa: E402
from backend.core.errores import ErrorNegocio  # noqa: E402
from backend.core.seguridad import hashear_contrasena  # noqa: E402
from backend.db import conexion  # noqa: E402
from backend.servicios.auth_servicio import AuthServicio  # noqa: E402
from backend.servicios.cliente_servicio import ClienteServicio  # noqa: E402
from backend.servicios.panel_servicio import PanelServicio  # noqa: E402
from backend.servicios.platillo_servicio import PlatilloServicio  # noqa: E402
from backend.servicios.reserva_servicio import ReservaServicio  # noqa: E402


class Fake:
    """Repositorio en memoria con el CRUD mínimo."""

    def __init__(self, llave, filas=()):
        self.llave, self.filas = llave, {f[llave]: dict(f) for f in filas}

    def obtener_por_id(self, id_registro):
        return self.filas.get(id_registro)

    def insertar(self, datos):
        nuevo = max(self.filas, default=0) + 1
        self.filas[nuevo] = {self.llave: nuevo, **datos}
        return self.filas[nuevo]

    def actualizar(self, id_registro, datos):
        if id_registro not in self.filas:  # igual que UPDATE ... RETURNING sin filas
            return None
        self.filas[id_registro].update(datos)
        return self.filas[id_registro]

    def obtener_todos(self, ordenar_por=None):
        return sorted(self.filas.values(), key=lambda f: f.get(ordenar_por, 0))


NIVELES = [
    {"id_nivel": 1, "nombre_nivel": "BASICO", "visitas_min": 0, "visitas_max": 5, "beneficio": "Acumulación"},
    {"id_nivel": 2, "nombre_nivel": "FRECUENTE", "visitas_min": 6, "visitas_max": 15, "beneficio": "10% de descuento"},
    {"id_nivel": 3, "nombre_nivel": "VIP", "visitas_min": 16, "visitas_max": 999999, "beneficio": "20% de descuento"},
]


class FakeNiveles(Fake):
    def por_visitas(self, visitas):
        return next((n for n in self.filas.values() if n["visitas_min"] <= visitas <= n["visitas_max"]), None)


class FakeClientes(Fake):
    def obtener_detalle(self, id_cliente):
        fila = self.filas.get(id_cliente)
        return {**fila, "nombre_completo": "Ana", "nombre_nivel": NIVELES[fila["id_nivel"] - 1]["nombre_nivel"]} if fila else None

    def sumar_visita(self, id_cliente):
        self.filas[id_cliente]["visitas"] += 1
        return self.filas[id_cliente]["visitas"]


class FakeReservas(Fake):
    def cambiar_estado(self, id_reserva, desde, hasta, monto=None):
        fila = self.filas.get(id_reserva)
        if not fila or fila["estado"] not in desde:
            return None
        fila["estado"] = hasta
        fila["monto_consumo"] = monto if monto is not None else fila["monto_consumo"]
        return fila

    def editar_pendiente(self, id_reserva, id_cliente, datos):
        fila = self.filas.get(id_reserva)
        if not fila or fila["id_cliente"] != id_cliente or fila["estado"] != "pendiente":
            return None
        return fila.update(datos) or fila


@contextmanager
def _sin_base_de_datos():
    yield mock.MagicMock()


class PruebaBase(unittest.TestCase):
    def setUp(self):
        parche = mock.patch.object(conexion, "obtener_conexion", _sin_base_de_datos)
        parche.start()
        self.addCleanup(parche.stop)
        self.niveles = FakeNiveles("id_nivel", NIVELES)
        self.clientes = FakeClientes("id_cliente", [
            {"id_cliente": 1, "id_usuario": 10, "visitas": 5, "id_nivel": 1, "membresia_inicio": None, "membresia_fin": None}])
        self.ingresos, self.renovaciones, self.bitacora = Fake("id"), Fake("id"), Fake("id")
        self.cliente_servicio = ClienteServicio()
        self.cliente_servicio._clientes, self.cliente_servicio._niveles = self.clientes, self.niveles
        self.cliente_servicio._ingresos, self.cliente_servicio._renovaciones = self.ingresos, self.renovaciones
        self.cliente_servicio._bitacora = self.bitacora


class PruebasReservas(PruebaBase):
    def setUp(self):
        super().setUp()
        self.reservas = FakeReservas("id_reserva", [
            {"id_reserva": i, "id_cliente": 1, "estado": e, "monto_consumo": Decimal(0)}
            for i, e in enumerate(("pendiente", "confirmada", "completada", "cancelada"), start=1)])
        self.servicio = ReservaServicio()
        self.servicio._reservas, self.servicio._clientes = self.reservas, self.cliente_servicio

    def test_confirmar_pendiente(self):
        self.assertEqual(self.servicio.aplicar_accion(1, "confirmar"), "Reservación confirmada.")
        self.assertEqual(self.reservas.filas[1]["estado"], "confirmada")

    def test_no_se_puede_completar_una_pendiente(self):
        with self.assertRaisesRegex(ErrorNegocio, "No se puede completar una reservación pendiente"):
            self.servicio.aplicar_accion(1, "completar")
        self.assertEqual(self.clientes.filas[1]["visitas"], 5)

    def test_completar_suma_visita_nivel_y_consumo(self):
        self.servicio.aplicar_accion(2, "completar", "150.50")
        self.assertEqual(self.reservas.filas[2]["estado"], "completada")
        self.assertEqual(self.clientes.filas[1]["visitas"], 6)
        self.assertEqual(self.clientes.filas[1]["id_nivel"], 2)  # 6 visitas → FRECUENTE
        ingreso = next(iter(self.ingresos.filas.values()))
        self.assertEqual((ingreso["id_cliente"], ingreso["monto"], ingreso["beneficio_aplicado"]),
                         (1, Decimal("150.50"), "10% de descuento"))

    def test_completar_dos_veces_cuenta_una_sola_visita(self):
        self.servicio.aplicar_accion(2, "completar")
        with self.assertRaises(ErrorNegocio):
            self.servicio.aplicar_accion(2, "completar")
        self.assertEqual(self.clientes.filas[1]["visitas"], 6)
        self.assertEqual(len(self.ingresos.filas), 1)

    def test_monto_invalido_no_cambia_nada(self):
        for texto in ("abc", "-5", "NaN", "Infinity", "1e50"):
            with self.assertRaisesRegex(ErrorNegocio, "monto"):
                self.servicio.aplicar_accion(2, "completar", texto)
        self.assertEqual(self.reservas.filas[2]["estado"], "confirmada")
        self.assertEqual(self.clientes.filas[1]["visitas"], 5)

    def test_monto_vacio_cuenta_como_cero(self):
        self.servicio.aplicar_accion(2, "completar", "  ")
        self.assertEqual(self.reservas.filas[2]["monto_consumo"], Decimal(0))

    def test_cancelar_solo_pendientes_y_confirmadas(self):
        self.servicio.aplicar_accion(1, "cancelar")
        self.servicio.aplicar_accion(2, "cancelar")
        for id_cerrada in (3, 4):
            with self.assertRaises(ErrorNegocio):
                self.servicio.aplicar_accion(id_cerrada, "cancelar")

    def test_reservacion_inexistente(self):
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.aplicar_accion(99, "confirmar")

    def test_cliente_no_puede_cancelar_reserva_ajena(self):
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.cancelar_propia(1, id_cliente=2)
        self.assertEqual(self.reservas.filas[1]["estado"], "pendiente")
        self.assertEqual(self.servicio.cancelar_propia(1, id_cliente=1), "Reservación cancelada.")

    def test_edicion_solo_propia_y_pendiente(self):
        datos = SimpleNamespace(model_dump=lambda: {"comensales": 6})
        self.assertEqual(self.servicio.editar(1, 1, datos), "Reservación actualizada.")
        for id_reserva, id_cliente in ((2, 1), (1, 2)):
            with self.assertRaises(ErrorNegocio):
                self.servicio.editar(id_reserva, id_cliente, datos)
        with self.assertRaisesRegex(ErrorNegocio, "pendientes"):
            self.servicio.obtener_editable(2, 1)
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.obtener_editable(1, 2)


class PruebasMembresias(PruebaBase):
    ADMIN = {"id_usuario": 99}

    def test_renovar_desde_hoy_si_no_tenia_membresia(self):
        fin = self.cliente_servicio.renovar(1, 90, self.ADMIN)
        self.assertEqual(fin, hoy() + timedelta(days=90))
        self.assertEqual(self.clientes.filas[1]["membresia_fin"], fin)
        self.assertEqual(self.clientes.filas[1]["membresia_inicio"], hoy())
        renovacion = next(iter(self.renovaciones.filas.values()))
        self.assertEqual((renovacion["dias_agregados"], renovacion["id_admin"]), (90, 99))
        self.assertIn("Renovación", next(iter(self.bitacora.filas.values()))["accion"])

    def test_renovar_vigente_suma_al_vencimiento(self):
        self.clientes.filas[1]["membresia_fin"] = hoy() + timedelta(days=10)
        self.assertEqual(self.cliente_servicio.renovar(1, 30, self.ADMIN), hoy() + timedelta(days=40))

    def test_renovar_duracion_invalida_o_cliente_inexistente(self):
        with self.assertRaisesRegex(ErrorNegocio, "duración"):
            self.cliente_servicio.renovar(1, 45, self.ADMIN)
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.cliente_servicio.renovar(77, 30, self.ADMIN)
        self.assertFalse(self.renovaciones.filas)

    def test_cambiar_nivel_registra_en_bitacora(self):
        self.assertEqual(self.cliente_servicio.cambiar_nivel(1, 3, self.ADMIN), "VIP")
        self.assertEqual(self.clientes.filas[1]["id_nivel"], 3)
        self.assertIn("BASICO → VIP", next(iter(self.bitacora.filas.values()))["detalle"])
        with self.assertRaises(ErrorNegocio):
            self.cliente_servicio.cambiar_nivel(1, 42, self.ADMIN)

    def test_llegar_a_16_visitas_es_vip(self):
        self.clientes.filas[1]["visitas"] = 15
        self.cliente_servicio.registrar_visita(1, Decimal(0))
        self.assertEqual(self.clientes.filas[1]["id_nivel"], 3)


class PruebasAuth(PruebaBase):
    def setUp(self):
        super().setUp()
        self.usuarios = type("U", (Fake,), {
            "id_rol": lambda s, nombre: {"admin": 1, "cliente": 2}[nombre],
            "obtener_por_correo": lambda s, correo: next((u for u in s.filas.values() if u["correo_electronico"] == correo.lower()), None),
        })("id_usuario", [{"id_usuario": 1, "correo_electronico": "ana@correo.com", "activo": True,
                           "contrasena_hash": hashear_contrasena("Secreta123"), "nombre_rol": "cliente"}])
        self.servicio = AuthServicio()
        self.servicio._usuarios, self.servicio._clientes, self.servicio._niveles = self.usuarios, self.clientes, self.niveles
        self.datos = SimpleNamespace(nombre_completo="Luis", correo_electronico="luis@correo.com",
                                     contrasena="Secreta123", telefono="5512345678")

    def test_registro_crea_usuario_y_perfil_basico_por_un_anio(self):
        usuario = self.servicio.registrar(self.datos)
        self.assertEqual(usuario["id_rol"], 2)
        self.assertNotEqual(usuario["contrasena_hash"], "Secreta123")
        perfil = self.clientes.filas[max(self.clientes.filas)]
        self.assertEqual((perfil["id_usuario"], perfil["id_nivel"], perfil["telefono"]), (usuario["id_usuario"], 1, "5512345678"))
        self.assertEqual(perfil["membresia_fin"], hoy() + timedelta(days=365))

    def test_registro_con_correo_repetido(self):
        self.datos.correo_electronico = "ana@correo.com"
        with self.assertRaisesRegex(ErrorNegocio, "Ya existe"):
            self.servicio.registrar(self.datos)
        self.assertEqual(len(self.usuarios.filas), 1)

    def test_login_correcto_actualiza_ultimo_acceso(self):
        usuario = self.servicio.autenticar(" ANA@correo.com ", "Secreta123")
        self.assertEqual(usuario["id_usuario"], 1)
        self.assertIsNotNone(self.usuarios.filas[1]["ultimo_acceso"])

    def test_login_fallido_siempre_el_mismo_mensaje(self):
        self.usuarios.filas[2] = {"id_usuario": 2, "correo_electronico": "off@correo.com", "activo": False,
                                  "contrasena_hash": hashear_contrasena("Secreta123"), "nombre_rol": "cliente"}
        for correo, contrasena in (("ana@correo.com", "mala"), ("nadie@correo.com", "Secreta123"), ("off@correo.com", "Secreta123")):
            with self.assertRaisesRegex(ErrorNegocio, "^Correo o contraseña incorrectos.$"):
                self.servicio.autenticar(correo, contrasena)


class PruebasPersonal(PruebaBase):
    ADMIN = {"id_usuario": 1}

    def setUp(self):
        super().setUp()
        self.usuarios = type("U", (Fake,), {
            "id_rol": lambda s, nombre: {"admin": 1, "chef": 2, "mesero": 3, "cliente": 4}.get(nombre),
            "obtener_por_correo": lambda s, correo: next((u for u in s.filas.values() if u["correo_electronico"] == correo.lower()), None),
        })("id_usuario", [{"id_usuario": 1, "nombre_completo": "Admin", "correo_electronico": "admin@x.co", "activo": True},
                          {"id_usuario": 2, "nombre_completo": "Ana", "correo_electronico": "ana@x.co", "activo": True}])
        self.servicio = AuthServicio()
        self.servicio._usuarios, self.servicio._bitacora = self.usuarios, self.bitacora
        self.datos = SimpleNamespace(nombre_completo="Luis Chef", correo_electronico="luis@x.co", contrasena="Secreta123", rol="chef")

    def test_crear_chef_con_rol_y_hash(self):
        mensaje = self.servicio.crear_personal(self.datos, self.ADMIN)
        creado = self.usuarios.filas[max(self.usuarios.filas)]
        self.assertEqual((creado["id_rol"], creado["correo_electronico"]), (2, "luis@x.co"))
        self.assertNotIn("Secreta123", creado["contrasena_hash"])
        self.assertIn("chef", mensaje)
        self.assertEqual(next(iter(self.bitacora.filas.values()))["accion"], "Alta de personal")

    def test_correo_repetido_o_rol_sin_configurar(self):
        self.datos.correo_electronico = "ana@x.co"
        with self.assertRaisesRegex(ErrorNegocio, "Ya existe"):
            self.servicio.crear_personal(self.datos, self.ADMIN)
        self.datos.correo_electronico, self.datos.rol = "nuevo@x.co", "inexistente"
        with self.assertRaisesRegex(ErrorNegocio, "roles"):
            self.servicio.crear_personal(self.datos, self.ADMIN)

    def test_desactivar_y_reactivar(self):
        self.servicio.cambiar_estado(2, False, self.ADMIN)
        self.assertFalse(self.usuarios.filas[2]["activo"])
        self.servicio.cambiar_estado(2, True, self.ADMIN)
        self.assertTrue(self.usuarios.filas[2]["activo"])
        self.assertEqual(len(self.bitacora.filas), 2)

    def test_no_puede_desactivarse_a_si_mismo_ni_a_inexistentes(self):
        with self.assertRaisesRegex(ErrorNegocio, "propia cuenta"):
            self.servicio.cambiar_estado(1, False, self.ADMIN)
        self.assertTrue(self.usuarios.filas[1]["activo"])
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.cambiar_estado(99, False, self.ADMIN)


class FakePlatillos(Fake):
    def alternar_disponibilidad(self, id_platillo):
        fila = self.filas.get(id_platillo)
        if fila:
            fila["disponible"] = not fila["disponible"]
        return fila


class PruebasMenu(PruebaBase):
    CHEF = {"id_usuario": 7}

    def setUp(self):
        super().setUp()
        self.platillos = FakePlatillos("id_platillo", [{"id_platillo": 1, "nombre_platillo": "Filete", "disponible": True}])
        self.categorias = Fake("id_categoria", [{"id_categoria": 1, "nombre_categoria": "Especialidades"}])
        self.servicio = PlatilloServicio()
        self.servicio._repositorio, self.servicio._categorias, self.servicio._bitacora = self.platillos, self.categorias, self.bitacora

    def datos(self, **extra):
        valores = {"nombre_platillo": "Tiramisú", "id_categoria": 1, "precio": Decimal("130")}
        return SimpleNamespace(model_dump=lambda: {**valores, **extra}, **{**valores, **extra})

    def test_crear_platillo_queda_en_bitacora(self):
        self.assertIn("Tiramisú", self.servicio.guardar(self.datos(), self.CHEF))
        self.assertEqual(len(self.platillos.filas), 2)
        registro = next(iter(self.bitacora.filas.values()))
        self.assertEqual((registro["accion"], registro["id_admin"]), ("Platillo creado", 7))

    def test_editar_platillo(self):
        self.servicio.guardar(self.datos(nombre_platillo="Filete XL"), self.CHEF, id_platillo=1)
        self.assertEqual(self.platillos.filas[1]["nombre_platillo"], "Filete XL")
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.guardar(self.datos(), self.CHEF, id_platillo=99)

    def test_categoria_inexistente_no_guarda_nada(self):
        with self.assertRaisesRegex(ErrorNegocio, "categoría"):
            self.servicio.guardar(self.datos(id_categoria=42), self.CHEF)
        self.assertEqual(len(self.platillos.filas), 1)
        self.assertFalse(self.bitacora.filas)

    def test_agotar_y_reactivar(self):
        self.assertIn("agotado", self.servicio.cambiar_disponibilidad(1, self.CHEF))
        self.assertFalse(self.platillos.filas[1]["disponible"])
        self.assertIn("disponible", self.servicio.cambiar_disponibilidad(1, self.CHEF))
        with self.assertRaises(ErrorNegocio):
            self.servicio.cambiar_disponibilidad(99, self.CHEF)

    def test_eliminar(self):
        self.platillos.eliminar_por_id = lambda i: self.platillos.filas.pop(i, None) is not None
        self.assertIn("eliminó", self.servicio.eliminar(1, self.CHEF))
        self.assertFalse(self.platillos.filas)
        with self.assertRaisesRegex(ErrorNegocio, "no existe"):
            self.servicio.eliminar(1, self.CHEF)


class PruebasTablerosPorRol(PruebaBase):
    def setUp(self):
        super().setUp()
        dia = hoy()
        lista = [
            {"id_reserva": 1, "fecha": dia, "hora": "13:00", "comensales": 4, "notas": "Alergia a nueces", "estado": "confirmada"},
            {"id_reserva": 2, "fecha": dia, "hora": "15:00", "comensales": 2, "notas": "", "estado": "pendiente"},
            {"id_reserva": 3, "fecha": dia + timedelta(days=2), "hora": "20:00", "comensales": 6, "notas": "Cumpleaños", "estado": "pendiente"},
        ]
        reservas = SimpleNamespace(
            activas_entre=lambda desde, hasta: [r for r in lista if desde <= r["fecha"] <= hasta],
            listar=lambda estado="": [r for r in lista if r["estado"] == estado],
            contar_por_estado=lambda: {"pendiente": 2, "confirmada": 1, "completada": 0, "cancelada": 0, "total": 3})
        platillos = SimpleNamespace(contadores=lambda: {"total": 28, "disponibles": 27, "agotados": 1, "destacados": 6})
        self.servicio = PanelServicio()
        self.servicio._reservas, self.servicio._platillos = reservas, platillos

    def test_tablero_de_cocina(self):
        datos = self.servicio.inicio_cocina()
        self.assertEqual(len(datos["reservas_hoy"]), 2)
        self.assertEqual(datos["comensales_hoy"], 6)
        self.assertEqual([r["notas"] for r in datos["con_notas"]], ["Alergia a nueces", "Cumpleaños"])
        self.assertEqual(datos["menu"]["agotados"], 1)

    def test_tablero_de_servicio(self):
        datos = self.servicio.inicio_servicio()
        self.assertEqual(len(datos["reservas_hoy"]), 2)
        self.assertEqual({r["id_reserva"] for r in datos["pendientes"]}, {2, 3})
        self.assertEqual(datos["conteo"]["pendiente"], 2)


if __name__ == "__main__":
    unittest.main()

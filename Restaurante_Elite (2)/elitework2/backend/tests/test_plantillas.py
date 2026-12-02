"""Renderiza todas las plantillas con datos de ejemplo (sin servidor ni base de datos).

Se usa StrictUndefined: cualquier variable mal escrita en una plantilla hace fallar la prueba.
"""

import re
import unittest
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape

from backend.core.config import BASE_DIR, NOMBRE_RESTAURANTE, hoy
from backend.core.formatos import FILTROS
from backend.core.permisos import enlaces_panel, etiqueta_rol, puede
from backend.servicios.reglas_membresia import con_estado

ENV = Environment(loader=FileSystemLoader(BASE_DIR / "templates"), autoescape=select_autoescape(["html"]),
                  undefined=StrictUndefined)
ENV.filters.update(FILTROS)
ENV.globals.update(hoy=hoy, marca=NOMBRE_RESTAURANTE, puede=puede, enlaces_panel=enlaces_panel, etiqueta_rol=etiqueta_rol)

HOY = hoy()
AHORA = datetime.now(timezone.utc)
ADMIN = {"id_usuario": 1, "nombre_completo": "Admin", "nombre_rol": "admin", "activo": True}
CHEF = {"id_usuario": 3, "nombre_completo": "Chef Luis", "nombre_rol": "chef", "activo": True}
MESERO = {"id_usuario": 4, "nombre_completo": "Mesero Pepe", "nombre_rol": "mesero", "activo": True}
CLIENTE_USR = {"id_usuario": 2, "nombre_completo": "Ana <script>alert(1)</script>", "nombre_rol": "cliente", "activo": True}
NIVELES = [
    {"id_nivel": 1, "nombre_nivel": "BASICO", "visitas_min": 0, "visitas_max": 5, "beneficio": "Acumulación"},
    {"id_nivel": 2, "nombre_nivel": "FRECUENTE", "visitas_min": 6, "visitas_max": 15, "beneficio": "10% de descuento"},
    {"id_nivel": 3, "nombre_nivel": "VIP", "visitas_min": 16, "visitas_max": 999999, "beneficio": "20% de descuento"},
]


def cliente(**extra):
    base = {"id_cliente": 7, "id_usuario": 2, "telefono": "5512345678", "visitas": 3, "id_nivel": 1,
            "membresia_inicio": HOY - timedelta(days=10), "membresia_fin": HOY + timedelta(days=20), "nombre_completo": "Ana Pérez",
            "correo_electronico": "ana@correo.com", "activo": True, "nombre_nivel": "BASICO", "beneficio": "Acumulación",
            "nivel_visitas_min": 0}
    return con_estado({**base, **extra}, HOY)


def reserva(estado, id_reserva, **extra):
    return {"id_reserva": id_reserva, "id_cliente": 7, "fecha": HOY + timedelta(days=2), "hora": time(19, 30), "comensales": 4,
            "notas": "", "monto_consumo": Decimal("250.50"), "estado": estado, "cliente": "Ana Pérez", "telefono": "55", **extra}


def render(plantilla, usuario=None, **contexto):
    base = {"usuario": usuario, "flash": None, "error": None, "form": None}
    return ENV.get_template(plantilla).render({**base, **contexto})


class PruebasPlantillasPublicas(unittest.TestCase):
    def test_portada_segun_usuario(self):
        anonimo = render("index.html")
        self.assertIn('enlace="/registro"', anonimo)
        self.assertIn("Bienvenido a Restaurante Élite", anonimo)
        cliente_html = render("index.html", CLIENTE_USR)
        self.assertIn('enlace="/reservaciones/nueva"', cliente_html)
        self.assertIn("Bienvenido, Ana 👋", cliente_html)
        html_admin = render("index.html", ADMIN)
        self.assertIn('enlace="/panel"', html_admin)
        self.assertNotIn('enlace="/reservaciones/nueva"', html_admin)

    def test_portada_tiene_todas_las_secciones_e_imagenes(self):
        html = render("index.html")
        for ancla in ('id="menu"', 'id="servicios"', 'id="opiniones"', 'id="contenedor-platillos"'):
            self.assertIn(ancla, html)
        for imagen in re.findall(r'src="/static/img/([^"]+)"', html):
            self.assertTrue((BASE_DIR / "static" / "img" / imagen).exists(), f"falta la imagen {imagen}")
        self.assertGreaterEqual(len(re.findall(r'src="/static/img/', html)), 9)

    def test_portada_escapa_el_nombre_del_usuario(self):
        self.assertNotIn("<script>", render("index.html", CLIENTE_USR))

    def test_marca_en_titulo_header_y_footer(self):
        html = render("login.html")
        self.assertIn("<title>Iniciar sesión · Restaurante Élite</title>", html)
        self.assertIn('class="header-titulo-marca">Restaurante Élite</a>', html)
        self.assertIn("<h2>Restaurante Élite</h2>", html)  # footer
        self.assertIn("Contacto", html)
        self.assertIn("Horario", html)
        self.assertNotIn("Gourmet", html)

    def test_panel_usa_la_marca_y_no_el_footer_publico(self):
        html = render("panel/bitacora.html", ADMIN, registros=[])
        self.assertIn('class="header-titulo-marca">Restaurante Élite</a>', html)
        self.assertNotIn("footer-contenedor-principal", html)

    def test_header_con_y_sin_sesion(self):
        self.assertIn("Iniciar sesión", render("login.html"))
        con_sesion = render("login.html", CLIENTE_USR)
        self.assertIn('action="/logout"', con_sesion)
        self.assertNotIn("Iniciar sesión</a>", con_sesion)

    def test_login_y_registro(self):
        self.assertIn('action="/login"', render("login.html"))
        html = render("registro.html", form={"nombre": 'Ana "X"', "telefono": "55", "correo": "a@b.co"}, error="Las contraseñas no coinciden.")
        self.assertIn("Las contraseñas no coinciden.", html)
        self.assertIn('value="Ana &#34;X&#34;"', html)  # valor conservado y escapado
        self.assertIn('minlength="8"', html)
        self.assertNotIn('type="password" value="a', html)

    def test_flash_exito(self):
        html = render("login.html", flash={"tipo": "exito", "mensaje": "Sesión cerrada."})
        self.assertIn('<alerta-notificacion mensaje="Sesión cerrada." tipo="exito">', html)

    def test_flash_se_escapa(self):
        html = render("login.html", flash={"tipo": "error", "mensaje": '"><img src=x onerror=alert(1)>'})
        self.assertNotIn("<img", html)


class PruebasPlantillasCliente(unittest.TestCase):
    def contexto_cuenta(self, **extra):
        c = cliente()
        base = dict(cliente=c, niveles=NIVELES, siguiente=NIVELES[1], faltan=3, progreso=50,
                    proximas=[reserva("pendiente", 5, notas="<b>mesa afuera</b>"), reserva("confirmada", 6)],
                    anteriores=[reserva("completada", 3), reserva("cancelada", 4)],
                    historial=[{"fecha": AHORA, "monto": Decimal("320"), "beneficio_aplicado": "10% de descuento"}])
        return {**base, **extra}

    def test_cuenta_completa(self):
        html = render("cliente/cuenta.html", CLIENTE_USR, **self.contexto_cuenta())
        self.assertIn("Te faltan 3 visitas para FRECUENTE", html)
        self.assertIn("width: 50%", html)
        self.assertIn("nivel-tarjeta--actual", html)
        self.assertEqual(html.count("nivel-tarjeta--actual"), 1)
        self.assertIn('action="/reservaciones/5/cancelar"', html)
        self.assertIn('action="/reservaciones/6/cancelar"', html)
        self.assertIn("/reservaciones/5/editar", html)
        self.assertNotIn("/reservaciones/6/editar", html)  # solo las pendientes se editan
        self.assertIn("$320.00", html)

    def test_cuenta_escapa_datos_del_usuario(self):
        html = render("cliente/cuenta.html", CLIENTE_USR, **self.contexto_cuenta())
        self.assertNotIn("<script>alert(1)", html)
        self.assertNotIn("<b>mesa afuera</b>", html)
        self.assertIn("&lt;b&gt;mesa afuera&lt;/b&gt;", html)

    def test_cuenta_vacia_y_nivel_maximo(self):
        html = render("cliente/cuenta.html", CLIENTE_USR, **self.contexto_cuenta(
            cliente=cliente(visitas=20, id_nivel=3, nombre_nivel="VIP", membresia_fin=None), siguiente=None, faltan=0,
            progreso=100, proximas=[], anteriores=[], historial=[]))
        self.assertIn("¡Alcanzaste el nivel más alto!", html)
        self.assertIn("No tienes reservaciones próximas.", html)
        self.assertIn("SIN MEMBRESÍA", html)

    def test_cuenta_sin_nivel(self):
        html = render("cliente/cuenta.html", CLIENTE_USR, **self.contexto_cuenta(
            cliente=cliente(id_nivel=None, nombre_nivel=None, beneficio=None, nivel_visitas_min=None)))
        self.assertIn("Sin nivel", html)

    def test_formulario_nueva_reserva(self):
        html = render("cliente/reserva_form.html", CLIENTE_USR, reserva=None)
        self.assertIn('action="/reservaciones/nueva"', html)
        self.assertIn(f'min="{HOY.isoformat()}"', html)
        self.assertIn("Reservar mesa", html)

    def test_formulario_editar_reserva(self):
        html = render("cliente/reserva_form.html", CLIENTE_USR, reserva=reserva("pendiente", 9, notas="Sin gluten"))
        self.assertIn('action="/reservaciones/9/editar"', html)
        self.assertIn("Sin gluten", html)
        self.assertIn('value="19:30:00"', html)
        self.assertIn("Guardar cambios", html)

    def test_formulario_con_error_conserva_valores(self):
        datos = {"id_reserva": None, "fecha": "2020-01-01", "hora": "19:00", "comensales": "40", "notas": "x"}
        html = render("cliente/reserva_form.html", CLIENTE_USR, reserva=datos, error="La fecha no puede ser anterior a hoy.")
        self.assertIn('action="/reservaciones/nueva"', html)
        self.assertIn('value="2020-01-01"', html)
        self.assertIn("La fecha no puede ser anterior a hoy.", html)


class PruebasPlantillasPanel(unittest.TestCase):
    def assert_seccion_activa(self, html, nombre):
        activos = re.findall(r'href="([^"]+)" class="panel-enlace panel-enlace--activo"', html)
        self.assertEqual(activos, [nombre])

    def test_inicio(self):
        html = render("panel/inicio.html", ADMIN, clientes={"total": 5, "vip": 1, "por_vencer": 2, "vencidas": 1, "activas": 4},
                      reservas={"pendiente": 3, "total": 9}, reservas_hoy=[reserva("confirmada", 1)], recientes=[reserva("pendiente", 2)],
                      por_vencer=[cliente(membresia_fin=HOY + timedelta(days=3))], top=[cliente()],
                      bitacora=[{"fecha": AHORA, "accion": "Cambio de nivel", "detalle": "Ana: BASICO → VIP"}])
        self.assert_seccion_activa(html, "/panel")
        self.assertIn("Ana: BASICO → VIP", html)
        self.assertNotIn("Iniciar sesión", html)  # el panel no usa el header público

    def test_inicio_vacio(self):
        html = render("panel/inicio.html", ADMIN, clientes={"total": 0, "vip": 0, "por_vencer": 0, "vencidas": 0},
                      reservas={"pendiente": 0}, reservas_hoy=[], recientes=[], por_vencer=[], top=[], bitacora=[])
        for vacio in ("No hay reservaciones para hoy.", "Ninguna por ahora.", "Sin clientes registrados.", "Sin movimientos registrados."):
            self.assertIn(vacio, html)

    def test_clientes(self):
        html = render("panel/clientes.html", ADMIN, buscar="An", estado="activas", clientes=[cliente()],
                      contadores={"total": 1, "activas": 1, "por_vencer": 0, "vencidas": 0}, niveles=NIVELES)
        self.assert_seccion_activa(html, "/panel/clientes")
        self.assertIn('href="/panel/clientes/7"', html)
        self.assertIn('value="An"', html)
        self.assertRegex(html, r'<option value="activas" selected>')

    def test_cliente_detalle(self):
        html = render("panel/cliente_detalle.html", ADMIN, cliente=cliente(), reservas=[reserva("completada", 1)],
                      conteo={"total": 1, "completada": 1, "cancelada": 0}, ingresos=[],
                      renovaciones=[{"fecha": AHORA, "dias_agregados": 30, "nueva_fecha": HOY, "administrador": None}])
        self.assert_seccion_activa(html, "/panel/clientes")
        self.assertIn("Sin consumos registrados.", html)
        self.assertIn("buscar=Ana%20P%C3%A9rez", html)

    def test_reservaciones_acciones_segun_estado(self):
        reservas = [reserva("pendiente", 1), reserva("confirmada", 2), reserva("completada", 3), reserva("cancelada", 4)]
        html = render("panel/reservaciones.html", ADMIN, buscar="", estado="", reservas=reservas,
                      conteo={"total": 4, "pendiente": 1, "confirmada": 1, "completada": 1, "cancelada": 1})
        self.assert_seccion_activa(html, "/panel/reservaciones")
        self.assertIn('action="/panel/reservaciones/1/confirmar"', html)
        self.assertNotIn('action="/panel/reservaciones/1/completar"', html)
        self.assertIn('action="/panel/reservaciones/2/completar"', html)
        self.assertEqual(html.count('name="monto"'), 1)
        for id_cancelable in (1, 2):
            self.assertIn(f'action="/panel/reservaciones/{id_cancelable}/cancelar"', html)
        for id_cerrada in (3, 4):
            self.assertNotIn(f"/panel/reservaciones/{id_cerrada}/", html)
        self.assertIn("$250.50", html)

    def test_membresias(self):
        vencida = cliente(id_cliente=8, nombre_completo='Luis "El" <i>', membresia_fin=HOY - timedelta(days=4))
        html = render("panel/membresias.html", ADMIN, buscar="", estado="", clientes=[cliente(), vencida], niveles=NIVELES,
                      contadores={"total": 2, "activas": 1, "por_vencer": 0, "vencidas": 1})
        self.assert_seccion_activa(html, "/panel/membresias")
        self.assertIn('action="/panel/membresias/7/nivel"', html)
        self.assertIn('action="/panel/membresias/8/renovar"', html)
        self.assertIn('<option value="1" selected>BASICO</option>', html)
        self.assertIn("VENCIDA", html)
        self.assertNotIn("<i>", html)  # el nombre se escapa también dentro del atributo confirmar

    def test_cuentas(self):
        usuarios = [{"id_usuario": 2, "nombre_completo": "Ana", "correo_electronico": "a@b.co", "nombre_rol": "cliente", "activo": False,
                     "ultimo_acceso": None, "fecha_creacion": AHORA}]
        html = render("panel/cuentas.html", ADMIN, buscar="", cuentas=usuarios,
                      contadores={"total": 1, "personal": 0, "clientes": 1, "activos": 0})
        self.assert_seccion_activa(html, "/panel/cuentas")
        self.assertIn("Inactiva", html)
        self.assertIn("Cliente", html)
        self.assertIn('action="/panel/cuentas/nueva"', html)
        for rol in ("chef", "mesero", "admin"):
            self.assertIn(f'<option value="{rol}">', html)
        self.assertIn('name="activo" value="1"', html)  # cuenta inactiva -> botón Activar

    def test_bitacora(self):
        html = render("panel/bitacora.html", ADMIN, registros=[{"fecha": AHORA, "administrador": None, "accion": "A", "detalle": "<x>"}])
        self.assert_seccion_activa(html, "/panel/bitacora")
        self.assertIn("&lt;x&gt;", html)
        self.assertIn("Todavía no hay", render("panel/bitacora.html", ADMIN, registros=[]))


PLATILLOS = [
    {"id_platillo": 1, "nombre_platillo": 'Filete <b>X</b>', "descripcion": "Corte premium", "precio": Decimal("380"), "id_categoria": 1,
     "categoria": "Especialidades", "calorias": 650, "ingredientes": "Res", "alergenos": "Lácteos", "imagen_url": "/static/img/platillo-salmon.jpg",
     "disponible": True, "destacado": True},
    {"id_platillo": 2, "nombre_platillo": "Tiramisú", "descripcion": None, "precio": Decimal("130"), "id_categoria": 6,
     "categoria": "Postres", "calorias": 0, "ingredientes": None, "alergenos": None, "imagen_url": None, "disponible": False, "destacado": False},
]
CATEGORIAS = [{"id_categoria": 1, "nombre_categoria": "Especialidades"}, {"id_categoria": 6, "nombre_categoria": "Postres"}]


class PruebasRolesYMenuLateral(unittest.TestCase):
    def textos_menu(self, usuario):
        html = render("panel/bitacora.html", usuario, registros=[])
        return re.findall(r'class="panel-enlace(?: panel-enlace--activo)?">([^<]+)</a>', html)

    def test_menu_lateral_por_rol(self):
        self.assertEqual(self.textos_menu(ADMIN), ["Inicio", "Mesas y QR", "Clientes", "Reservaciones", "Membresías", "Menú", "Cuentas", "Bitácora"])
        self.assertEqual(self.textos_menu(CHEF), ["Inicio", "Reservaciones", "Menú"])
        self.assertEqual(self.textos_menu(MESERO), ["Inicio", "Mesas y QR", "Clientes", "Reservaciones"])

    def test_el_panel_muestra_nombre_y_rol(self):
        html = render("panel/bitacora.html", CHEF, registros=[])
        self.assertIn("Chef Luis", html)
        self.assertIn("<span>Chef</span>", html)

    def test_chef_ve_reservaciones_sin_acciones(self):
        reservas = [reserva("pendiente", 1), reserva("confirmada", 2)]
        html = render("panel/reservaciones.html", CHEF, buscar="", estado="", reservas=reservas,
                      conteo={"total": 2, "pendiente": 1, "confirmada": 1, "completada": 0, "cancelada": 0})
        self.assertIn("solo lectura", html)
        self.assertNotIn("<th>Acciones</th>", html)
        self.assertNotIn("/panel/reservaciones/1/confirmar", html)

    def test_mesero_gestiona_reservaciones(self):
        html = render("panel/reservaciones.html", MESERO, buscar="", estado="", reservas=[reserva("pendiente", 1)],
                      conteo={"total": 1, "pendiente": 1, "confirmada": 0, "completada": 0, "cancelada": 0})
        self.assertIn('action="/panel/reservaciones/1/confirmar"', html)

    def test_ficha_de_cliente_oculta_membresia_al_mesero(self):
        datos = dict(cliente=cliente(), reservas=[], conteo={"total": 0, "completada": 0, "cancelada": 0}, ingresos=[], renovaciones=[])
        self.assertIn("/panel/membresias?buscar=", render("panel/cliente_detalle.html", ADMIN, **datos))
        self.assertNotIn("/panel/membresias?buscar=", render("panel/cliente_detalle.html", MESERO, **datos))

    def test_cabecera_publica_muestra_panel_a_todo_el_personal(self):
        for usuario in (ADMIN, CHEF, MESERO):
            self.assertIn('href="/panel"', render("login.html", usuario))
        self.assertNotIn('href="/panel"', render("login.html", CLIENTE_USR))

    def test_portada_ofrece_ir_al_panel_al_personal(self):
        for usuario in (ADMIN, CHEF, MESERO):
            self.assertIn('enlace="/panel"', render("index.html", usuario))


class PruebasPantallasNuevas(unittest.TestCase):
    def test_carta_publica(self):
        html = render("menu.html")
        for elemento in ('id="filtros-menu"', 'id="buscar-platillo"', 'id="conteo-menu"', 'id="contenedor-platillos"', "data-filtros"):
            self.assertIn(elemento, html)

    def test_gestion_de_menu(self):
        html = render("panel/menu.html", CHEF, platillos=PLATILLOS, contadores={"total": 2, "disponibles": 1, "agotados": 1, "destacados": 1})
        self.assertIn('class="panel-enlace panel-enlace--activo">Menú</a>', html)
        self.assertIn('enlace="/panel/menu/nuevo"', html)
        self.assertIn('action="/panel/menu/1/disponibilidad"', html)
        self.assertIn('texto="Marcar agotado"', html)       # el 1 está disponible
        self.assertIn('texto="Marcar disponible"', html)    # el 2 está agotado
        self.assertIn('action="/panel/menu/2/eliminar"', html)
        self.assertIn("Agotado", html)
        self.assertNotIn("<b>X</b>", html)                  # el nombre se escapa

    def test_formulario_nuevo_platillo(self):
        html = render("panel/menu_form.html", CHEF, platillo=None, categorias=CATEGORIAS)
        self.assertIn('action="/panel/menu/nuevo"', html)
        self.assertIn("Nuevo platillo", html)
        self.assertRegex(html, r'name="disponible" checked')          # por defecto disponible
        self.assertNotRegex(html, r'name="destacado" checked')
        self.assertIn('<option value="6">Postres</option>', html)

    def test_formulario_editar_platillo(self):
        html = render("panel/menu_form.html", CHEF, platillo=PLATILLOS[0], categorias=CATEGORIAS)
        self.assertIn('action="/panel/menu/1/editar"', html)
        self.assertIn('<option value="1" selected>Especialidades</option>', html)
        self.assertIn('value="380', html)
        self.assertRegex(html, r'name="destacado" checked')
        self.assertIn("&lt;b&gt;X&lt;/b&gt;", html)

    def test_formulario_con_error_conserva_valores(self):
        valores = {"id_platillo": None, "nombre_platillo": "Taco", "descripcion": "", "precio": "abc", "id_categoria": "6",
                   "calorias": "", "ingredientes": "", "alergenos": "", "imagen_url": "", "disponible": False, "destacado": True}
        html = render("panel/menu_form.html", CHEF, platillo=valores, categorias=CATEGORIAS, error="Ingresa un precio válido.")
        self.assertIn("Ingresa un precio válido.", html)
        self.assertIn('value="Taco"', html)
        self.assertIn('<option value="6" selected>Postres</option>', html)
        self.assertNotRegex(html, r'name="disponible" checked')
        self.assertRegex(html, r'name="destacado" checked')
        self.assertIn('action="/panel/menu/nuevo"', html)

    def test_tablero_de_cocina(self):
        html = render("panel/inicio_cocina.html", CHEF, reservas_hoy=[reserva("confirmada", 1, notas="Alergia a nueces")], comensales_hoy=4,
                      con_notas=[reserva("pendiente", 2, notas="Cumpleaños")], menu={"total": 28, "disponibles": 27, "agotados": 1, "destacados": 6})
        for texto in ("Alergia a nueces", "Cumpleaños", "Comensales hoy", "Administrar menú"):
            self.assertIn(texto, html)
        self.assertEqual(self.vacio("panel/inicio_cocina.html").count("No hay reservaciones para hoy."), 1)

    def vacio(self, plantilla):
        return render(plantilla, CHEF, reservas_hoy=[], comensales_hoy=0, con_notas=[], menu={"total": 0, "disponibles": 0, "agotados": 0, "destacados": 0})

    def test_tablero_de_servicio(self):
        conteo = {"pendiente": 1, "confirmada": 0, "completada": 3, "cancelada": 0, "total": 4}
        html = render("panel/inicio_servicio.html", MESERO, reservas_hoy=[], pendientes=[reserva("pendiente", 9)], conteo=conteo)
        self.assertIn('action="/panel/reservaciones/9/confirmar"', html)
        self.assertIn('action="/panel/reservaciones/9/cancelar"', html)
        vacio = render("panel/inicio_servicio.html", MESERO, reservas_hoy=[], pendientes=[], conteo=conteo)
        self.assertIn("Todo al día", vacio)


class PruebasFormatos(unittest.TestCase):
    def test_filtros(self):
        self.assertEqual(FILTROS["fecha"](date(2026, 3, 5)), "05/03/2026")
        self.assertEqual(FILTROS["fecha"](None), "—")
        self.assertEqual(FILTROS["hora"](time(9, 5)), "09:05")
        # 02:00 UTC del día 6 = 20:00 del día 5 en la Ciudad de México
        self.assertEqual(FILTROS["fecha_hora"](datetime(2026, 3, 6, 2, 0, tzinfo=timezone.utc)), "05/03/2026 20:00")


if __name__ == "__main__":
    unittest.main()

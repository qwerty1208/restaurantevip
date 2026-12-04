"""Pruebas de la matriz de permisos por rol (sin base de datos)."""

import unittest

from backend.core import permisos as p


class PruebasPermisos(unittest.TestCase):
    def test_matriz_completa(self):
        esperado = {
            p.ADMIN: {"inicio", "mesas", "clientes", "reservaciones", "gestion_reservas", "membresias", "menu", "cuentas", "bitacora", "mesas"},
            p.CHEF: {"inicio", "reservaciones", "menu"},
            p.MESERO: {"inicio", "mesas", "clientes", "reservaciones", "gestion_reservas", "mesas"},
            p.CLIENTE: set(),
        }
        for rol, secciones in esperado.items():
            permitidas = {s for s in p.SECCIONES if p.puede(rol, s)}
            self.assertEqual(permitidas, secciones, f"permisos de {rol}")

    def test_el_chef_no_gestiona_reservaciones_ni_cuentas(self):
        self.assertTrue(p.puede(p.CHEF, "reservaciones"))
        self.assertFalse(p.puede(p.CHEF, "gestion_reservas"))
        self.assertFalse(p.puede(p.CHEF, "cuentas"))

    def test_solo_admin_toca_membresias_cuentas_y_bitacora(self):
        for seccion in ("membresias", "cuentas", "bitacora"):
            self.assertEqual(p.SECCIONES[seccion], (p.ADMIN,))

    def test_rol_o_seccion_desconocidos_se_deniegan(self):
        self.assertFalse(p.puede("hacker", "inicio"))
        self.assertFalse(p.puede(p.ADMIN, "seccion_inexistente"))
        self.assertFalse(p.puede(None, "inicio"))

    def test_menu_lateral_solo_enlaza_a_secciones_permitidas(self):
        for rol in (p.ADMIN, p.CHEF, p.MESERO, p.CLIENTE):
            for seccion, url, _ in p.enlaces_panel(rol):
                self.assertTrue(p.puede(rol, seccion))
                self.assertTrue(url.startswith("/panel"))
        self.assertEqual(p.enlaces_panel(p.CLIENTE), [])

    def test_todo_enlace_del_menu_tiene_su_seccion(self):
        self.assertTrue({s for s, _, _ in p.ENLACES_PANEL} <= set(p.SECCIONES))

    def test_personal_son_los_tres_roles_del_restaurante(self):
        self.assertEqual(set(p.PERSONAL), {"admin", "chef", "mesero"})
        self.assertNotIn(p.CLIENTE, p.PERSONAL)

    def test_etiquetas(self):
        self.assertEqual(p.etiqueta_rol("chef"), "Chef")
        self.assertEqual(p.etiqueta_rol("raro"), "raro")


if __name__ == "__main__":
    unittest.main()

# Guía para probar Restaurante Élite 5.0

> La interfaz conserva las hojas de estilo y la paleta del proyecto. Esta guía permite recorrer las funciones instaladas; no incluye usuarios ni contraseñas ficticias.

## 1. Arranque local (Windows)
1. Descomprime el ZIP y entra a la carpeta que contiene `backend` y `requirements.txt`.
2. Configura `.env` con tu conexión Neon y `SECRET_KEY` (no compartas este archivo).
3. Ejecuta `herramientas/iniciar_restaurante.ps1` desde PowerShell. Si Windows bloquea el script, ejecuta una sola vez en la terminal actual: `Set-ExecutionPolicy -Scope Process Bypass`, y vuelve a ejecutar el script.
4. Abre http://127.0.0.1:8000. API/docs: http://127.0.0.1:8000/docs.

## 2. Acceso y roles
- Crea un cliente desde el registro público y entra con su correo/contraseña.
- Si aún no tienes administrador, desde la terminal del proyecto crea uno: `python -m backend.db.crear_admin admin@correo.com "Administrador" "CambiaEstaClave123"`.
- Desde administración, crea/activa cuentas de mesero y chef y prueba que el menú del panel muestre solamente las secciones permitidas.
- Prueba salir y volver a entrar. No reutilices contraseñas de producción en un entorno de prueba.

## 3. Lista de pruebas de recorrido
- [ ] Portada y navegación pública
- [ ] Menú: buscar, filtrar categorías y ver platillos
- [ ] Registro e inicio de sesión de cliente
- [ ] Cuenta de cliente, perfil, membresía e historial
- [ ] Reservación: crear, editar cuando esté pendiente y cancelar
- [ ] Panel: indicadores y reservaciones
- [ ] Reservaciones: confirmar, completar y cancelar como rol autorizado
- [ ] Completar una reservación con consumo y verificar que contabilice visita/nivel
- [ ] Clientes: consulta y detalle
- [ ] Membresías: consultar/gestionar según permisos
- [ ] Cuentas de personal: crear/activar/desactivar (administrador)
- [ ] Menú de cocina/chef: crear, editar, destacar y marcar platillo agotado
- [ ] Pedido en línea: añadir productos al carrito y confirmar con cliente autenticado
- [ ] Pedidos en panel: buscar, filtrar y cambiar estado; verificar actualizaciones en la pantalla
- [ ] Mesas: ver códigos QR e imprimir
- [ ] Bitácora de actividad (administrador)
- [ ] Face ID/Windows Hello: registrar passkey desde Cuenta; probar en el mismo origen (127.0.0.1) y con dispositivo compatible

## 4. Pruebas automáticas (sin Neon)
Desde la carpeta del proyecto:
`python -m unittest discover -s backend/tests -t .`

## Notas
- Las pruebas automáticas no sustituyen la prueba manual de conexión a Neon ni la validación del navegador/dispositivo.
- Passkeys requieren un origen compatible; localhost/127.0.0.1 es válido para desarrollo, pero no alternes entre ambos después del registro.
- QR y pedidos dependen de la base de datos configurada.

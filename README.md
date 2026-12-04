# Restaurante Élite

Menú, reservaciones y programa de lealtad (niveles BÁSICO / FRECUENTE / VIP) para un restaurante.
FastAPI + PostgreSQL (Neon) + Jinja2 + Web Components. Despliegue en Render.

## Roles y permisos
| Rol | Qué puede hacer |
|---|---|
| **Cliente** | Reservar, editar y cancelar sus reservaciones; ver su nivel, membresía e historial. |
| **Mesero** | Gestionar reservaciones (confirmar / completar con consumo / cancelar) y consultar clientes. |
| **Chef** | Gestionar el menú (crear, editar, agotar, destacar y eliminar platillos) y consultar reservaciones y notas/alergias. |
| **Administrador** | Todo lo anterior + membresías, cuentas del personal (alta y activar/desactivar) y bitácora. |

Los permisos viven en un solo archivo, `backend/core/permisos.py`: las rutas lo usan para autorizar y el menú lateral para mostrarse.

## Funcionalidad
- **Público:** portada, carta completa con filtros por categoría y buscador (28 platillos), registro e inicio de sesión (por correo).
- **Cliente:** reservar, editar (si está pendiente) y cancelar; ver nivel, vigencia de membresía, progreso e historial de visitas.
- **Personal (`/panel`):** cada rol ve su propio tablero y solo las secciones que le corresponden (ver tabla de roles).
- Al **completar** una reservación se suma una visita, se recalcula el nivel y se guarda el consumo.

## Arquitectura (por capas)
```
controladores  ->  servicios  ->  repositorios  ->  db (PostgreSQL)
 (rutas HTTP)     (reglas)        (solo SQL)
esquemas (Pydantic) validan la entrada · core/ (config, seguridad, plantillas)
```
Los repositorios heredan de `RepositorioBase` (CRUD genérico); los esquemas de `*Base`; los componentes JS de `ComponenteBase`.

## Puesta en marcha
```bash
python -m venv .venv && .venv\Scripts\activate        # Windows  (Linux/Mac: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env                                  # y completa DATABASE_URL y SECRET_KEY (también se lee .env.local, que tiene prioridad)
python -m backend.db.ejecutor_scripts                   # crea tablas y datos iniciales (idempotente)
python -m backend.db.crear_admin admin@correo.com "Tu Nombre" "tu-contraseña"          # administrador
python -m backend.db.crear_admin chef@correo.com "Nombre Chef" "contraseña" chef        # opcional: chef o mesero
# (después el administrador crea más cuentas de personal desde Panel > Cuentas)
uvicorn backend.main:app --reload
```
Abre http://127.0.0.1:8000 · API interactiva en `/docs`.

## Pruebas
```bash
python -m unittest discover -s backend/tests -t .
```
Cubren reglas de membresía, seguridad (hash y sesión), lógica de los servicios (con repositorios en memoria)
y el renderizado de todas las plantillas. No requieren base de datos.

## Seguridad
- Contraseñas con PBKDF2-SHA256 (formato compatible con Django). Sesión en cookie HttpOnly firmada (HS256), `SameSite=Lax`.
- Todo acceso a datos usa consultas parametrizadas; las plantillas escapan HTML automáticamente.
- Las rutas `/panel` y `POST /api/platillos` exigen rol administrador.
- Secretos solo por variables de entorno (`.env`, nunca en Git).


## Paquete de entrega (versión visual mejorada)

Esta versión incluye un refinamiento de estilos responsive, consistencia visual, microinteracciones, estados de foco accesibles y ajustes para tablas/formularios. Se conservó la arquitectura y lógica original.

### Preparación local
1. Descomprime el proyecto.
2. Crea un entorno virtual: `python -m venv .venv` y actívalo.
3. Instala dependencias: `pip install -r requirements.txt`.
4. Copia `.env.example` a `.env` y completa las variables.
5. Inicializa la base de datos con el procedimiento SQL/documentado del proyecto.
6. Ejecuta: `uvicorn backend.main:app --reload` (consulta el punto de entrada y configuración si el comando difiere).

**Seguridad:** el ZIP de entrega no contiene el archivo `.env` real ni el entorno virtual. Si la contraseña de la base de datos del archivo `.env` original fue compartida, publicada o entregada, cámbiala/rotala en Neon y configura el nuevo valor en tu `.env` local.

## Acceso biométrico (Passkeys / WebAuthn)

La autenticación biométrica es procesada por el dispositivo (Face ID, Windows Hello, Touch ID o llave FIDO compatible); el servidor almacena credenciales criptográficas públicas, no fotografías ni datos biométricos. Para habilitar el flujo:

1. Instala dependencias: `pip install -r requirements.txt`.
2. Configura `WEBAUTHN_RP_ID` y `WEBAUTHN_ORIGIN` en `.env`. En desarrollo, usa consistentemente `127.0.0.1` (o `localhost`, pero no alternes ambos). En producción, requiere HTTPS y el dominio exacto.
3. Ejecuta los scripts SQL: `python -m backend.db.ejecutor_scripts` (incluye `03_passkeys.sql`).
4. Inicia sesión con contraseña, abre Mi cuenta y registra la Passkey del dispositivo.
5. En el login, escribe el correo y pulsa “Ingresar con Face ID / Windows Hello”.

En producción, establece el RP ID al dominio (p. ej. `restaurante.example.com`) y el Origin a la URL HTTPS exacta. No expongas el archivo `.env`.

## Restaurante Élite 3.0 — Pedidos y lealtad

La migración `backend/db/sql/04_pedidos_vip.sql` crea las tablas de pedidos/detalle y agrega puntos y acumulado de compra a clientes. Aplica todas las migraciones con:

```powershell
python -m backend.db.ejecutor_scripts
```

**Pedidos en línea:** el cliente debe iniciar sesión y tener perfil de cliente; desde el carrito puede confirmar. El servidor valida cada ID contra platillos disponibles y recalcula el precio y total desde PostgreSQL. Se guarda pedido y detalle en una transacción, y acumula **1 punto por cada $10 MXN** de compra. API cliente: `POST /api/pedidos`, `GET /api/pedidos/mis-pedidos`, `GET /api/pedidos/{id}`.

**Personal:** `/api/pedidos/panel` (Administrador, chef y mesero según permiso) muestra pedidos recientes y permite actualizar estado. API: `GET /api/pedidos/admin/listado`, `PATCH /api/pedidos/admin/{id}/estado`.

Estados: recibido, preparando, listo, entregado y cancelado. La implementación no procesa pagos ni realiza reembolsos; la actualización de estado no revierte automáticamente puntos.


## Restaurante Élite 4.0 — Centro operativo

El panel de pedidos incorpora indicadores, búsqueda por cliente/número, filtro de estado, actualización manual y refresco automático cada 10 segundos. La actualización de estado sigue usando la API existente con autorización del panel.


# Restaurante Élite — paquete de mejoras

## Ejecutar localmente

1. Instala Python 3.11+ y abre esta carpeta en VS Code.
2. En PowerShell, desde `proyecto1`, ejecuta:
   `python -m pip install -r requirements.txt`
3. Copia `.env.example` como `.env` y completa `DATABASE_URL` y `SECRET_KEY`.
4. Con Neon conectado, inicializa las tablas y datos base:
   `python -m backend.db.ejecutor_scripts`
5. (Opcional) Crea el usuario administrador con los datos del `.env`:
   `python -m backend.db.crear_admin`
6. Inicia el servidor:
   `python -m uvicorn backend.main:app --reload`
7. Abre `http://127.0.0.1:8000`; la documentación API está en `/docs`.

## Seguridad

- No compartas ni subas tu `.env`.
- Usa una cadena de Neon con SSL (`sslmode=require`).
- Define una `SECRET_KEY` aleatoria, por ejemplo con `python -c "import secrets; print(secrets.token_hex(32))"`.
- Para despliegue con HTTPS, configura `COOKIE_SEGURA=1`.

## Cambios incluidos en esta entrega

- Refuerzo visual del panel de personal: navegación, tarjetas KPI, tablas, formularios y responsive.
- Ajustes de portada y ancla de servicios.
- Catálogo de demostración con imágenes de apoyo y aviso visible si la API no está disponible.
- Se conserva el catálogo real de API; el catálogo de respaldo es sólo para presentación y no persiste.
- Pruebas automatizadas de la plantilla y lógica: 92 pruebas aprobadas en el entorno de preparación.

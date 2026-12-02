import './components/alerta-notificacion.js';
import './components/boton-reutilizable.js';
import './components/tarjeta-platillo.js';
import { ModalProducto } from './components/modal-producto.js';


// 1. DICCIONARIO DE ERRORES POR ÁREA Y CONSTANTES DEL SISTEMA

export const ERRORES_AREA = {
    registro: {
        VALIDACION:         'Verifica que el correo no esté registrado y la contraseña cumpla el formato.',
        CORREO_DUPLICADO:   'Ese correo ya está registrado. Intenta iniciar sesión o usa otro correo.',
        CONTRASENA_DEBIL:   'La contraseña debe tener al menos 6 caracteres para proteger tu cuenta.',
        TELEFONO_INVALIDO:  'El teléfono ingresado no tiene un formato válido; revísalo antes de enviar.',
        CAMPOS_INCOMPLETOS: 'Completa todos los campos obligatorios del formulario de registro.',
        PERMISO_BLOQUE:     'El rol actual no tiene habilitado el flujo de registro en esta vista.',
        CONEXION:           'No se pudo conectar con el servidor para crear la cuenta.',
        SERVIDOR:           'El servidor de registro tuvo un problema interno. Intenta de nuevo en unos segundos.',
        DEFAULT:            'No se pudo completar el registro.',
    },
    login: {
        CREDENCIALES:          'Correo o contraseña incorrectos.',
        INACTIVO:              'Tu cuenta está desactivada o no tiene permiso para esa ruta.',
        PASSKEY:               'Autenticación biométrica fallida o sin Passkey registrada.',
        PASSKEY_NO_SOPORTADA:  'Este navegador o dispositivo no admite Passkeys.',
        PASSKEY_NO_REGISTRADA: 'Esta cuenta aún no tiene Passkey registrada. Entra con contraseña y actívala en Mi cuenta.',
        PASSKEY_CANCELADA:     'Se canceló la verificación biométrica en el dispositivo.',
        CAMPOS_INCOMPLETOS:    'Ingresa tu correo y contraseña para continuar.',
        PERMISO_DESTINO:       'Tu cuenta autenticó, pero no tiene permiso para acceder a la ruta destino.',
        CONEXION:              'Sin conexión con el servicio de autenticación.',
        SERVIDOR:              'El servicio de autenticación respondió con error interno.',
        DEFAULT:               'Error al iniciar sesión.',
    },
    cuenta: {
        SESION:            'Tu sesión expiró. Vuelve a iniciar sesión.',
        PASSKEY:           'No se pudo registrar la Passkey en este dispositivo.',
        PASSKEY_CANCELADA: 'Se canceló el registro biométrico en el dispositivo.',
        PERMISO_ROL:       'Tu rol actual no tiene acceso a esta sección de cuenta.',
        CONEXION:          'Sin conexión al actualizar los datos de tu cuenta.',
        DEFAULT:           'No se pudieron actualizar los datos de tu cuenta.',
    },
    menu: {
        API_CAIDA:           'Catálogo de demostración: la conexión a la base de datos no está disponible. Los datos no se guardan.',
        SIN_DATOS:           'No encontramos platillos con ese criterio.',
        PLATILLO_AGOTADO:    'Este platillo está agotado por el momento.',
        PLATILLO_NO_DISP:    'Este platillo no está disponible en este horario o categoría.',
        PLATILLO_OCULTO:     'Este platillo está oculto para el público general.',
        PERMISO_EDICION:     'Solo Chef o Administrador pueden modificar o destacar platillos.',
        PERMISO_ELIMINAR:    'Solo Administrador puede eliminar platillos del menú.',
        ACCION_NO_PERMITIDA: 'La acción solicitada sobre el platillo no está permitida en este bloque.',
        DEFAULT:             'Error al cargar o gestionar el menú.',
    },
    carrito: {
        VACIO:             'Agrega platillos antes de confirmar',
        DEMO:              'El catálogo demo no permite pedidos. Conecta la base de datos.',
        SESION:            'Inicia sesión para confirmar tu pedido',
        PLATILLO_AGOTADO:  'Uno o más platillos de tu carrito se agotaron. Revísalos antes de confirmar.',
        PLATILLO_OCULTO:   'Uno o más platillos de tu carrito ya no están disponibles en el menú.',
        CANTIDAD_INVALIDA: 'La cantidad de cada platillo debe ser mayor a cero.',
        MESA_INVALIDA:     'El código de mesa indicado no es válido; se enviará sin mesa asignada.',
        PERMISO_ROL:       'Tu rol actual no tiene permiso para confirmar pedidos en este bloque.',
        CONEXION:          'Error al registrar pedido. Tu carrito se conserva intacto.',
        DEFAULT:           'Error al registrar pedido',
    },
    pedidos: {
        CARGA:             'No se pudo cargar la lista de pedidos del panel.',
        ESTADO:            'No fue posible actualizar el estado del pedido.',
        ESTADO_INVALIDO:   'La transición de estado solicitada no está permitida.',
        PERMISO_OPERACION: 'Solo Mesero, Chef o Administrador pueden operar el panel de pedidos.',
        SOCKET:            'Conexión en tiempo real perdida; reconectando automáticamente...',
        DEFAULT:           'Error en el módulo operativo de pedidos.',
    },
    reservaciones: {
        CARGA:                'No se pudieron cargar las reservaciones disponibles.',
        CREACION:             'No fue posible registrar tu reservación.',
        FECHA_INVALIDA:       'Selecciona una fecha y hora válida para la reservación.',
        COMENSALES_INVALIDOS: 'Indica un número válido de comensales.',
        PERMISO_ROL:          'Tu rol no tiene permiso para gestionar reservaciones en esta ruta.',
        CONEXION:             'Sin conexión con el módulo de reservaciones.',
        DEFAULT:              'Error en el módulo de reservaciones.',
    },
    cuentas: {
        CARGA:             'No se pudo cargar el listado de cuentas y roles.',
        ROL_INVALIDO:      'El rol seleccionado no es válido en el sistema.',
        PERMISO_ADMIN:     'Solo el rol Administrador puede gestionar cuentas y roles.',
        AUTO_BLOQUEO:      'No puedes quitar privilegios de administrador a tu propia cuenta activa.',
        DEFAULT:           'Error en la administración de cuentas.',
    },
};

export const ROLES_SISTEMA = Object.freeze({
    INVITADO:      'invitado',
    CLIENTE:       'cliente',
    MESERO:        'mesero',
    CHEF:          'chef',
    ADMINISTRADOR: 'administrador',
});

export const ROLES_VALIDOS = Object.freeze([
    ROLES_SISTEMA.INVITADO,
    ROLES_SISTEMA.CLIENTE,
    ROLES_SISTEMA.MESERO,
    ROLES_SISTEMA.CHEF,
    ROLES_SISTEMA.ADMINISTRADOR,
]);

export const ROLES_STAFF = Object.freeze([
    ROLES_SISTEMA.MESERO,
    ROLES_SISTEMA.CHEF,
    ROLES_SISTEMA.ADMINISTRADOR,
]);

export const ROLES_GESTION_MENU = Object.freeze([
    ROLES_SISTEMA.CHEF,
    ROLES_SISTEMA.ADMINISTRADOR,
]);

export const ESTADOS_PLATILLO = Object.freeze({
    DISPONIBLE: 'disponible',
    AGOTADO:    'agotado',
    OCULTO:     'oculto',
    DESTACADO:  'destacado',
});

// ============================================================================
// 2. RASTREADOR DE VARIABLES (VAL) Y REGLAS DE RUTA / PERMISOS / PLATILLOS
// ============================================================================
export const REGISTRO_GLOBAL_VALS = [];

export function clonarSeguro(valor) {
    if (valor === null || valor === undefined || typeof valor !== 'object') return valor;
    if (typeof structuredClone === 'function') {
        try { return structuredClone(valor); } catch { /* respaldo */ }
    }
    if (Array.isArray(valor)) return valor.map(clonarSeguro);
    const copia = {};
    for (const [k, v] of Object.entries(valor)) copia[k] = clonarSeguro(v);
    return copia;
}

export function crearRastreadorVal(nombre, tipo, valorInicial, ruta = 'global') {
    const val = {
        id: `${ruta}::${nombre}::${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        nombre,
        tipo,
        ruta,
        valor: clonarSeguro(valorInicial),
        estado: 'INICIALIZADO',
        ultimoError: null,
        traza: [
            {
                paso: 0,
                etapa: 'DECLARACION_VAL',
                timestamp: new Date().toISOString(),
                resumen: `val ${nombre}: ${tipo} inicializada en ${ruta}`,
            },
        ],
    };

    REGISTRO_GLOBAL_VALS.push(val);
    if (REGISTRO_GLOBAL_VALS.length > 250) REGISTRO_GLOBAL_VALS.shift();

    return {
        get data() { return val; },
        registrarPaso(etapa, resumen, nuevoValor = undefined) {
            if (nuevoValor !== undefined) val.valor = clonarSeguro(nuevoValor);
            val.estado = etapa;
            val.traza.push({
                paso: val.traza.length,
                etapa,
                timestamp: new Date().toISOString(),
                resumen,
            });
            return val;
        },
        registrarError(error) {
            val.estado = 'ERROR_CAPTURADO';
            val.ultimoError = {
                tipo: error?.tipo || null,
                status: error?.status ?? null,
                mensaje: error?.mensaje || error?.message || error?.detail || 'Error sin mensaje',
                timestamp: new Date().toISOString(),
            };
            val.traza.push({
                paso: val.traza.length,
                etapa: 'CATCH_ACTIVO',
                timestamp: new Date().toISOString(),
                resumen: val.ultimoError.mensaje,
            });
            return val;
        },
    };
}

export const REGLAS_RUTA = {
    '/registro': {
        bloque: 'auth_publico',
        areaError: 'registro',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/menu',
    },
    '/login': {
        bloque: 'auth_publico',
        areaError: 'login',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/menu',
    },
    '/cuenta': {
        bloque: 'cliente',
        areaError: 'cuenta',
        rolesPermitidos: ['cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/login',
    },
    '/menu': {
        bloque: 'catalogo_publico',
        areaError: 'menu',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: true,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/login',
    },
    '/carrito': {
        bloque: 'pedidos_cliente',
        areaError: 'carrito',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: true,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/login',
    },
    '/reservaciones': {
        bloque: 'reservaciones_cliente',
        areaError: 'reservaciones',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        rutaFallbackSinPermiso: '/login',
    },
    '/panel/pedidos': {
        bloque: 'operacion_personal',
        areaError: 'pedidos',
        rolesPermitidos: ['mesero', 'chef', 'administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        rutaFallbackSinPermiso: '/menu',
    },
    '/panel/menu': {
        bloque: 'gestion_menu',
        areaError: 'menu',
        rolesPermitidos: ['chef', 'administrador'],
        requierePlatillos: true,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        rutaFallbackSinPermiso: '/menu',
    },
    '/panel/cuentas': {
        bloque: 'administracion',
        areaError: 'cuentas',
        rolesPermitidos: ['administrador'],
        requierePlatillos: false,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        rutaFallbackSinPermiso: '/menu',
    },
};

export function normalizarRol(rol) {
    const limpio = String(rol || ROLES_SISTEMA.INVITADO).trim().toLowerCase();
    return ROLES_VALIDOS.includes(limpio) ? limpio : ROLES_SISTEMA.INVITADO;
}

export function resolverReglaRuta(ruta = '/') {
    const limpia = String(ruta || '/').split('?')[0].split('#')[0] || '/';
    if (REGLAS_RUTA[limpia]) return REGLAS_RUTA[limpia];
    const coincidencia = Object.keys(REGLAS_RUTA).find((clave) => limpia.startsWith(clave));
    return coincidencia ? REGLAS_RUTA[coincidencia] : REGLAS_RUTA['/menu'];
}

export function validarAccesoBloque(ruta, rolUsuario = ROLES_SISTEMA.INVITADO) {
    const regla = resolverReglaRuta(ruta);
    const rolLimpio = normalizarRol(rolUsuario);
    const autorizado = regla.rolesPermitidos.includes(rolLimpio);

    return {
        permitido: autorizado,
        rol: rolLimpio,
        bloque: regla.bloque,
        areaError: regla.areaError,
        regla,
        motivo: autorizado
            ? null
            : `El rol "${rolLimpio}" no tiene permiso para operar en el bloque "${regla.bloque}" (${ruta}).`,
    };
}

export function inspeccionarEstadoPlatillo(platillo = {}) {
    const agotado = Boolean(platillo?.agotado)
        || platillo?.disponible === false
        || (platillo?.stock !== undefined && platillo?.stock !== null && Number(platillo.stock) <= 0);

    const oculto = Boolean(platillo?.oculto)
        || platillo?.activo === false
        || platillo?.visible === false;

    const destacado = Boolean(platillo?.destacado);
    const idPlatillo = platillo?.id_platillo ?? platillo?.id ?? null;
    const esDemo = Boolean(platillo?.es_demo) || idPlatillo === null || idPlatillo === undefined || idPlatillo === '';

    let estado = ESTADOS_PLATILLO.DISPONIBLE;
    if (oculto) estado = ESTADOS_PLATILLO.OCULTO;
    else if (agotado) estado = ESTADOS_PLATILLO.AGOTADO;
    else if (destacado) estado = ESTADOS_PLATILLO.DESTACADO;

    return {
        idPlatillo,
        agotado,
        oculto,
        destacado,
        esDemo,
        estado,
        categoria: platillo?.categoria || 'General',
        precio: Math.max(0, Number(platillo?.precio) || 0),
        nombre: platillo?.nombre_platillo || platillo?.nombre || 'Platillo',
    };
}

export function validarAccionPlatillo(platillo, accion, rolUsuario = ROLES_SISTEMA.INVITADO, ruta = '/menu') {
    const regla = resolverReglaRuta(ruta);
    const rolLimpio = normalizarRol(rolUsuario);
    const info = inspeccionarEstadoPlatillo(platillo);
    const esStaffMenu = ROLES_GESTION_MENU.includes(rolLimpio);
    const esAdmin = rolLimpio === ROLES_SISTEMA.ADMINISTRADOR;

    switch (accion) {
        case 'agregar_carrito':
        case 'confirmar_pedido':
        case 'ajustar_cantidad':
            if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) {
                return { ok: false, tipo: 'PLATILLO_OCULTO', mensaje: ERRORES_AREA.menu.PLATILLO_OCULTO, info };
            }
            if (info.agotado && !regla.permitePlatillosAgotados && !esStaffMenu) {
                return { ok: false, tipo: 'PLATILLO_AGOTADO', mensaje: ERRORES_AREA.menu.PLATILLO_AGOTADO, info };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'ver_detalle':
        case 'ver_nutricion':
        case 'filtrar':
        case 'buscar':
        case 'quitar_item':
            if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) {
                return { ok: false, tipo: 'PLATILLO_NO_DISP', mensaje: ERRORES_AREA.menu.PLATILLO_NO_DISP, info };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'editar_menu':
        case 'marcar_agotado':
        case 'marcar_disponible':
        case 'destacar':
        case 'ocultar_platillo':
            if (!esStaffMenu) {
                return { ok: false, tipo: 'PERMISO_EDICION', mensaje: ERRORES_AREA.menu.PERMISO_EDICION, info };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'eliminar_platillo':
            if (!esAdmin) {
                return { ok: false, tipo: 'PERMISO_ELIMINAR', mensaje: ERRORES_AREA.menu.PERMISO_ELIMINAR, info };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        default:
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };
    }
}

export function filtrarPlatillosPorRolYRuta(platillos = [], rolUsuario = ROLES_SISTEMA.INVITADO, ruta = '/menu') {
    const regla = resolverReglaRuta(ruta);
    const rolLimpio = normalizarRol(rolUsuario);
    const esStaffMenu = ROLES_GESTION_MENU.includes(rolLimpio);

    return (Array.isArray(platillos) ? platillos : []).filter((platillo) => {
        const info = inspeccionarEstadoPlatillo(platillo);
        if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) return false;
        return true;
    });
}


// 3. RESOLUCIÓN AUTOMÁTICA EN CATCH + CLIENTE HTTP + WEBAUTHN

export function resolverSituacionEnCatch({
    area = 'menu',
    ruta = '/menu',
    rolUsuario = ROLES_SISTEMA.INVITADO,
    error = {},
    rastreador = null,
    acciones = {},
}) {
    const diccionarioArea = ERRORES_AREA[area] || ERRORES_AREA.menu;
    const codigo = error?.tipo || error?.status || 'DEFAULT';
    const regla = resolverReglaRuta(ruta);

    if (rastreador) rastreador.registrarError(error);

    switch (area) {
        case 'registro':
            switch (codigo) {
                case 'PERMISO_USUARIO':
                    acciones.redirigir?.(regla.rutaFallbackSinPermiso || '/menu');
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_BLOQUE };
                case 'CAMPOS_INCOMPLETOS':
                    acciones.enfocarCampoFaltante?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.CAMPOS_INCOMPLETOS };
                case 'CONTRASENA_DEBIL':
                    acciones.enfocarContrasena?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.CONTRASENA_DEBIL };
                case 'TELEFONO_INVALIDO':
                    acciones.enfocarTelefono?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.TELEFONO_INVALIDO };
                case 409:
                    acciones.enfocarCorreo?.();
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || diccionarioArea.CORREO_DUPLICADO };
                case 400:
                case 422:
                case 'VALIDACION':
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.mensaje || diccionarioArea.VALIDACION };
                case 500:
                case 502:
                case 503:
                case 504:
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.SERVIDOR };
                case 'CONEXION':
                case 0:
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CONEXION };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.DEFAULT };
            }

        case 'login':
            switch (codigo) {
                case 'CAMPOS_INCOMPLETOS':
                case 'VALIDACION':
                    acciones.enfocarCampoFaltante?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.CAMPOS_INCOMPLETOS };
                case 'PASSKEY_NO_SOPORTADA':
                    acciones.ocultarBotonPasskey?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PASSKEY_NO_SOPORTADA };
                case 'PASSKEY_NO_REGISTRADA':
                    acciones.sugerirPassword?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PASSKEY_NO_REGISTRADA };
                case 'PASSKEY_CANCELADA':
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PASSKEY_CANCELADA };
                case 'PERMISO_DESTINO':
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_DESTINO };
                case 'PERMISO_USUARIO':
                case 403:
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.INACTIVO };
                case 401:
                    acciones.limpiarContrasena?.();
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CREDENCIALES };
                case 'CONEXION':
                case 0:
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CONEXION };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.DEFAULT };
            }

        case 'cuenta':
            switch (codigo) {
                case 401:
                    acciones.redirigir?.('/login');
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.SESION };
                case 'PERMISO_USUARIO':
                case 403:
                    acciones.redirigir?.(regla.rutaFallbackSinPermiso || '/menu');
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_ROL };
                case 'PASSKEY_CANCELADA':
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || ERRORES_AREA.login.PASSKEY_CANCELADA };
                case 'PASSKEY_NO_SOPORTADA':
                    acciones.ocultarBotonPasskey?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || ERRORES_AREA.login.PASSKEY_NO_SOPORTADA };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.PASSKEY };
            }

        case 'menu':
            switch (codigo) {
                case 'PLATILLO_AGOTADO':
                    acciones.marcarTarjetaAgotada?.(error.platillo);
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PLATILLO_AGOTADO };
                case 'PLATILLO_OCULTO':
                case 'PLATILLO_NO_DISP':
                    acciones.ocultarTarjetaNoDisponible?.(error.platillo);
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PLATILLO_NO_DISP };
                case 'PERMISO_EDICION':
                case 'PERMISO_ELIMINAR':
                case 'ACCION_NO_PERMITIDA':
                case 'PERMISO_USUARIO':
                case 403:
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_EDICION };
                case 'CONEXION':
                case 0:
                case 500:
                case 502:
                case 503:
                case 504:
                default:
                    acciones.activarRespaldoDemo?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: diccionarioArea.API_CAIDA };
            }

        case 'carrito':
            switch (codigo) {
                case 401:
                    acciones.conservarCarrito?.();
                    acciones.redirigir?.('/login');
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.SESION };
                case 'PERMISO_USUARIO':
                case 403:
                    acciones.conservarCarrito?.();
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_ROL };
                case 'VACIO':
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.VACIO };
                case 'DEMO':
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.DEMO };
                case 'PLATILLO_AGOTADO':
                case 'PLATILLO_OCULTO':
                    acciones.depurarNoDisponibles?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || ERRORES_AREA.carrito.PLATILLO_AGOTADO };
                case 'CANTIDAD_INVALIDA':
                    acciones.sanitizarCantidades?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.CANTIDAD_INVALIDA };
                case 'MESA_INVALIDA':
                    acciones.sanitizarMesa?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.MESA_INVALIDA };
                case 'CONEXION':
                case 0:
                    acciones.conservarCarrito?.();
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CONEXION };
                default:
                    acciones.conservarCarrito?.();
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.DEFAULT };
            }

        case 'pedidos':
            switch (codigo) {
                case 401:
                case 403:
                case 'PERMISO_USUARIO':
                    acciones.redirigir?.('/login');
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_OPERACION };
                case 'SOCKET':
                    return { resuelto: true, nivel: 'advertencia', mensaje: diccionarioArea.SOCKET };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.CARGA };
            }

        default:
            return { resuelto: true, nivel: 'error', mensaje: error?.message || 'Error al registrar pedido' };
    }
}

export async function conectarEndpoint(url, metodo = 'GET', cuerpo = null, headersExtra = {}, opciones = {}) {
    const esFormData = cuerpo instanceof FormData;
    const config = {
        method: metodo,
        ...opciones,
        headers: {
            ...(cuerpo && !esFormData ? { 'Content-Type': 'application/json' } : {}),
            ...headersExtra,
            ...(opciones.headers || {}),
        },
        ...(cuerpo !== null
            ? { body: esFormData || typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }
            : {}),
    };

    let respuesta;
    try {
        respuesta = await fetch(url, config);
    } catch {
        const errorRed = new Error('Error de red al conectar con el servidor.');
        errorRed.status = 0;
        errorRed.tipo = 'CONEXION';
        throw errorRed;
    }

    const texto = await respuesta.text();
    let datos = null;
    if (texto) {
        try { datos = JSON.parse(texto); } catch { datos = texto; }
    }

    if (!respuesta.ok) {
        const detalle = (typeof datos === 'object' && datos !== null && (datos.detail || datos.message))
            || (typeof datos === 'string' && datos)
            || `HTTP ${respuesta.status}`;
        const error = new Error(detalle);
        error.status = respuesta.status;
        error.detail = typeof datos === 'object' && datos !== null ? datos.detail : null;
        error.datos = datos;
        throw error;
    }

    return {
        status: respuesta.status,
        ...(typeof datos === 'object' && datos !== null ? datos : { data: datos }),
    };
}

export const passkeysHelper = {
    decode: (s) => Uint8Array.from(
        atob(String(s || '').replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - String(s || '').length % 4) % 4)),
        (c) => c.charCodeAt(0)
    ),
    encode: (b) => {
        let s = '';
        for (const c of new Uint8Array(b)) s += String.fromCharCode(c);
        return btoa(s).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    },
    prepOptions(o) {
        const copia = clonarSeguro(o || {});
        if (copia.challenge) copia.challenge = this.decode(copia.challenge);
        if (copia.user?.id) copia.user.id = this.decode(copia.user.id);
        if (Array.isArray(copia.allowCredentials)) {
            copia.allowCredentials = copia.allowCredentials.map((c) => ({ ...c, id: this.decode(c.id) }));
        }
        if (Array.isArray(copia.excludeCredentials)) {
            copia.excludeCredentials = copia.excludeCredentials.map((c) => ({ ...c, id: this.decode(c.id) }));
        }
        return copia;
    },
    serial(c) {
        return {
            id: c.id,
            rawId: this.encode(c.rawId),
            type: c.type,
            response: {
                clientDataJSON: this.encode(c.response.clientDataJSON),
                ...(c.response.attestationObject ? { attestationObject: this.encode(c.response.attestationObject) } : {}),
                ...(c.response.authenticatorData ? { authenticatorData: this.encode(c.response.authenticatorData) } : {}),
                ...(c.response.signature ? { signature: this.encode(c.response.signature) } : {}),
                ...(c.response.userHandle ? { userHandle: this.encode(c.response.userHandle) } : {}),
                ...(c.response.transports ? { transports: c.response.transports } : {}),
            },
        };
    },
};


// 4. CATÁLOGO DEMO Y ALERTA GLOBAL CONECTADA A <alerta-notificacion>

const CATALOGO_DEMO = [
    { nombre_platillo: 'Carpaccio de res', descripcion: 'Láminas finas de res, parmesano, rúcula y aceite de oliva.', precio: 185, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', ingredientes: 'Res, parmesano, rúcula, limón, aceite de oliva', alergenos: 'Lácteos', calorias: 320, destacado: true },
    { nombre_platillo: 'Crema de temporada', descripcion: 'Crema suave de verduras de temporada con crujiente artesanal.', precio: 125, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=85', ingredientes: 'Verduras, crema, especias, pan', alergenos: 'Lácteos, gluten', calorias: 240, destacado: false },
    { nombre_platillo: 'Filete a las brasas', descripcion: 'Corte premium con puré de papa y vegetales al grill.', precio: 420, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85', ingredientes: 'Filete de res, papa, mantequilla, vegetales', alergenos: 'Lácteos', calorias: 680, destacado: true },
    { nombre_platillo: 'Salmón en costra', descripcion: 'Salmón dorado, costra de hierbas y salsa cítrica.', precio: 365, categoria: 'Mariscos', imagen_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=85', ingredientes: 'Salmón, hierbas, limón, aceite de oliva', alergenos: 'Pescado', calorias: 510, destacado: true },
    { nombre_platillo: 'Pasta de la casa', descripcion: 'Pasta fresca con salsa cremosa, parmesano y albahaca.', precio: 245, categoria: 'Pastas', imagen_url: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', ingredientes: 'Pasta, crema, parmesano, albahaca', alergenos: 'Gluten, lácteos', calorias: 590, destacado: false },
    { nombre_platillo: 'Risotto de hongos', descripcion: 'Arroz cremoso, selección de hongos y toque de trufa.', precio: 285, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=85', ingredientes: 'Arroz, hongos, caldo, parmesano, trufa', alergenos: 'Lácteos', calorias: 460, destacado: true },
    { nombre_platillo: 'Tarta de chocolate', descripcion: 'Chocolate intenso, frutos rojos y crema ligera.', precio: 145, categoria: 'Postres', imagen_url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85', ingredientes: 'Chocolate, harina, huevo, frutos rojos', alergenos: 'Gluten, huevo', calorias: 390, destacado: false },
    { nombre_platillo: 'Limonada de la casa', descripcion: 'Limonada fresca con hierbabuena y un toque de cítricos.', precio: 85, categoria: 'Bebidas', imagen_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=900&q=85', ingredientes: 'Limón, hierbabuena, agua, azúcar', alergenos: 'Ninguno', calorias: 110, destacado: false },
    { nombre_platillo: 'Bruschettas de jitomate', descripcion: 'Pan artesanal tostado con jitomate, albahaca y aceite de oliva.', precio: 145, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=85', ingredientes: 'Pan, jitomate, albahaca, aceite de oliva', alergenos: 'Gluten', calorias: 260, destacado: false },
    { nombre_platillo: 'Croquetas de jamón serrano', descripcion: 'Croquetas doradas de bechamel y jamón serrano con alioli.', precio: 175, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85', ingredientes: 'Jamón serrano, leche, harina, huevo, alioli', alergenos: 'Gluten, lácteos, huevo', calorias: 380, destacado: false },
    { nombre_platillo: 'Tabla de quesos artesanales', descripcion: 'Selección de quesos, frutos secos, miel y pan de masa madre.', precio: 285, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=85', ingredientes: 'Quesos, nueces, miel, pan', alergenos: 'Lácteos, frutos secos, gluten', calorias: 540, destacado: true },
    { nombre_platillo: 'Pimientos rellenos de quinoa', descripcion: 'Pimientos rostizados con quinoa, vegetales y hierbas frescas.', precio: 195, categoria: 'Entradas', imagen_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', ingredientes: 'Pimientos, quinoa, verduras, hierbas', alergenos: 'Ninguno', calorias: 290, destacado: false },
    { nombre_platillo: 'Medallón de res con mantequilla de hierbas', descripcion: 'Medallón sellado, mantequilla aromática y vegetales de temporada.', precio: 455, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=900&q=85', ingredientes: 'Res, mantequilla, hierbas, vegetales', alergenos: 'Lácteos', calorias: 720, destacado: true },
    { nombre_platillo: 'Chamorro confitado', descripcion: 'Chamorro de cerdo cocido lentamente con glaseado de cerveza y especias.', precio: 365, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85', ingredientes: 'Cerdo, cerveza, especias, puré', alergenos: 'Gluten', calorias: 860, destacado: false },
    { nombre_platillo: 'Suprema de pollo rellena', descripcion: 'Pollo relleno de espinaca y queso, con salsa ligera de champiñones.', precio: 295, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85', ingredientes: 'Pollo, espinaca, queso, champiñones', alergenos: 'Lácteos', calorias: 590, destacado: false },
    { nombre_platillo: 'Vegetales al grill con hummus', descripcion: 'Vegetales de temporada asados, hummus y aceite de hierbas.', precio: 235, categoria: 'Platos fuertes', imagen_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=85', ingredientes: 'Vegetales, garbanzo, tahini, aceite', alergenos: 'Ajonjolí', calorias: 390, destacado: false },
    { nombre_platillo: 'Tacos de camarón al chipotle', descripcion: 'Camarones salteados, col fresca y crema de chipotle en tortillas.', precio: 265, categoria: 'Mariscos', imagen_url: 'https://images.unsplash.com/photo-1551504734-5ee9c9c9c8a?auto=format&fit=crop&w=900&q=85', ingredientes: 'Camarón, tortilla, col, chipotle', alergenos: 'Mariscos, lácteos', calorias: 440, destacado: true },
    { nombre_platillo: 'Atún sellado en ajonjolí', descripcion: 'Atún sellado, costra de ajonjolí y ensalada cítrica.', precio: 345, categoria: 'Mariscos', imagen_url: 'https://images.unsplash.com/photo-1519708227418-c8fd9e2b3e1?auto=format&fit=crop&w=900&q=85', ingredientes: 'Atún, ajonjolí, cítricos, vegetales', alergenos: 'Pescado, ajonjolí', calorias: 420, destacado: false },
    { nombre_platillo: 'Fettuccine de camarón', descripcion: 'Pasta fresca con camarones, ajo, vino blanco y perejil.', precio: 295, categoria: 'Pastas', imagen_url: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', ingredientes: 'Fettuccine, camarón, ajo, vino, perejil', alergenos: 'Gluten, mariscos', calorias: 610, destacado: false },
    { nombre_platillo: 'Penne arrabiata', descripcion: 'Penne con salsa de tomate, ajo, chile y albahaca fresca.', precio: 205, categoria: 'Pastas', imagen_url: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', ingredientes: 'Penne, tomate, ajo, chile, albahaca', alergenos: 'Gluten', calorias: 480, destacado: false },
    { nombre_platillo: 'Gnocchi de papa', descripcion: 'Gnocchi artesanal con salsa de gorgonzola y nuez tostada.', precio: 255, categoria: 'Pastas', imagen_url: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', ingredientes: 'Papa, harina, gorgonzola, nuez', alergenos: 'Gluten, lácteos, frutos secos', calorias: 570, destacado: false },
    { nombre_platillo: 'Panna cotta de vainilla', descripcion: 'Panna cotta sedosa con frutos rojos y coulis de temporada.', precio: 125, categoria: 'Postres', imagen_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85', ingredientes: 'Crema, vainilla, frutos rojos', alergenos: 'Lácteos', calorias: 320, destacado: false },
    { nombre_platillo: 'Pastel de tres leches', descripcion: 'Bizcocho esponjoso bañado en tres leches y decorado con crema.', precio: 115, categoria: 'Postres', imagen_url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85', ingredientes: 'Harina, leche, huevo, crema', alergenos: 'Gluten, lácteos, huevo', calorias: 440, destacado: true },
    { nombre_platillo: 'Macarons surtidos', descripcion: 'Selección de macarons franceses con sabores de temporada.', precio: 150, categoria: 'Postres', imagen_url: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=900&q=85', ingredientes: 'Almendra, azúcar, huevo, crema', alergenos: 'Frutos secos, huevo, lácteos', calorias: 360, destacado: false },
    { nombre_platillo: 'Chocolate caliente artesanal', descripcion: 'Chocolate mexicano espeso con canela y espuma de leche.', precio: 85, categoria: 'Bebidas', imagen_url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85', ingredientes: 'Chocolate, leche, canela', alergenos: 'Lácteos', calorias: 210, destacado: false },
    { nombre_platillo: 'Agua de frutos rojos', descripcion: 'Bebida fresca de frutos rojos, limón y agua natural.', precio: 75, categoria: 'Bebidas', imagen_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=900&q=85', ingredientes: 'Frutos rojos, limón, agua', alergenos: 'Ninguno', calorias: 95, destacado: false },
    { nombre_platillo: 'Tisana de frutos y especias', descripcion: 'Infusión caliente de frutos, canela y especias aromáticas.', precio: 70, categoria: 'Bebidas', imagen_url: 'https://images.unsplash.com/photo-1544787219-7f47?auto=format&fit=crop&w=900&q=85', ingredientes: 'Frutos, canela, especias', alergenos: 'Ninguno', calorias: 40, destacado: false },
];

export function mostrarAlertaGlobal(mensaje, tipo = 'info') {
    const alerta = document.querySelector('alerta-notificacion');
    if (alerta) {
        if (typeof alerta.mostrar === 'function') {
            alerta.mostrar(mensaje, tipo);
            return;
        }
        alerta.setAttribute('mensaje', mensaje);
        alerta.setAttribute('tipo', tipo);
        alerta.setAttribute('visible', 'true');
    }
    const passkeyMsg = document.getElementById('passkey-message');
    if (passkeyMsg) passkeyMsg.textContent = mensaje;
}


// 5. FLUJO DE RUTAS DE ACCESO (/registro, /login, /cuenta)

export function initRegistro(rolActual = ROLES_SISTEMA.INVITADO) {
    const form = document.getElementById('form-registro');
    if (!form) return null;

    const rastreador = crearRastreadorVal('registro', 'DatosRegistro', null, '/registro');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datosRegistro = {
            nombre: form.nombre?.value?.trim() || '',
            correo: form.correo?.value?.trim() || '',
            telefono: form.telefono?.value?.trim() || '',
            contrasena: form.contrasena?.value || '',
        };
        rastreador.registrarPaso('CAPTURA_FORMULARIO', 'Datos capturados en #form-registro', {
            ...datosRegistro,
            contrasena: datosRegistro.contrasena ? '***' : '',
        });

        try {
            const acceso = validarAccesoBloque('/registro', rolActual);
            if (!acceso.permitido) throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };

            switch (true) {
                case !datosRegistro.nombre || !datosRegistro.correo || !datosRegistro.contrasena:
                    throw { tipo: 'CAMPOS_INCOMPLETOS', mensaje: ERRORES_AREA.registro.CAMPOS_INCOMPLETOS };
                case datosRegistro.contrasena.length < 6:
                    throw { tipo: 'CONTRASENA_DEBIL', mensaje: ERRORES_AREA.registro.CONTRASENA_DEBIL };
                case Boolean(datosRegistro.telefono) && !/^[0-9+\-\s()]{7,20}$/.test(datosRegistro.telefono):
                    throw { tipo: 'TELEFONO_INVALIDO', mensaje: ERRORES_AREA.registro.TELEFONO_INVALIDO };
            }

            rastreador.registrarPaso('LLAMADA_BD_API', 'Enviando POST /api/auth/registro');
            const respuesta = await conectarEndpoint('/api/auth/registro', 'POST', datosRegistro);

            switch (respuesta.status) {
                case 200:
                case 201:
                    rastreador.registrarPaso('REGISTRO_EXITOSO', 'Cuenta creada en BD');
                    mostrarAlertaGlobal(respuesta.mensaje || 'Cuenta creada correctamente.', 'exito');
                    if (respuesta.redirect_url) {
                        setTimeout(() => { location.href = respuesta.redirect_url; }, 700);
                    }
                    break;
                default:
                    throw { tipo: 'DEFAULT', detail: respuesta.detail };
            }
        } catch (error) {
            const resolucion = resolverSituacionEnCatch({
                area: 'registro',
                ruta: '/registro',
                rolUsuario: rolActual,
                error,
                rastreador,
                acciones: {
                    redirigir: (url) => { location.href = url; },
                    enfocarCampoFaltante: () => [form.nombre, form.correo, form.contrasena].find((el) => el && !el.value.trim())?.focus(),
                    enfocarContrasena: () => form.contrasena?.focus(),
                    enfocarTelefono: () => form.telefono?.focus(),
                    enfocarCorreo: () => form.correo?.focus(),
                },
            });
            mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
        }
    });

    return rastreador;
}

export function initLogin() {
    const rutaActual = '/login';
    const rastreador = crearRastreadorVal('sesion', 'CredencialesLogin', null, rutaActual);

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const sesion = {
                correo: formLogin.correo?.value?.trim() || '',
                contrasena: formLogin.contrasena?.value || '',
            };
            rastreador.registrarPaso('CAPTURA_LOGIN', 'Credenciales capturadas en #form-login', {
                correo: sesion.correo,
                contrasena: sesion.contrasena ? '***' : '',
            });

            try {
                const accesoBloque = validarAccesoBloque(rutaActual, ROLES_SISTEMA.INVITADO);
                if (!accesoBloque.permitido) throw { tipo: 'PERMISO_USUARIO', mensaje: accesoBloque.motivo };
                if (!sesion.correo || !sesion.contrasena) {
                    throw { tipo: 'CAMPOS_INCOMPLETOS', mensaje: ERRORES_AREA.login.CAMPOS_INCOMPLETOS };
                }

                rastreador.registrarPaso('AUTENTICANDO_API', 'Enviando POST /api/auth/login');
                const respuesta = await conectarEndpoint('/api/auth/login', 'POST', sesion);
                const rolAsignado = normalizarRol(respuesta?.rol || ROLES_SISTEMA.CLIENTE);
                const destino = respuesta?.redirect_url || (ROLES_STAFF.includes(rolAsignado) ? '/panel/pedidos' : '/menu');

                const accesoDestino = validarAccesoBloque(destino, rolAsignado);
                if (!accesoDestino.permitido) throw { tipo: 'PERMISO_DESTINO', mensaje: accesoDestino.motivo };

                switch (respuesta.status) {
                    case 200:
                        rastreador.registrarPaso('SESION_ACTIVA', `Rol ${rolAsignado} -> ${destino}`);
                        location.href = destino;
                        break;
                    default:
                        throw { tipo: 'DEFAULT' };
                }
            } catch (error) {
                const resolucion = resolverSituacionEnCatch({
                    area: 'login',
                    ruta: rutaActual,
                    rolUsuario: ROLES_SISTEMA.INVITADO,
                    error,
                    rastreador,
                    acciones: {
                        enfocarCampoFaltante: () => (!sesion.correo ? formLogin.correo : formLogin.contrasena)?.focus(),
                        limpiarContrasena: () => { if (formLogin.contrasena) formLogin.contrasena.value = ''; },
                    },
                });
                mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
            }
        });
    }

    const btnPasskey = document.getElementById('passkey-login');
    if (btnPasskey) {
        btnPasskey.addEventListener('click', async () => {
            const credencialLogin = {
                correo: document.getElementById('correo')?.value?.trim() || '',
                origen: resolverReglaRuta(rutaActual).bloque,
            };
            const rastreadorPasskey = crearRastreadorVal('credencialLogin', 'AsercionWebAuthn', credencialLogin, rutaActual);

            try {
                if (!window.PublicKeyCredential) {
                    throw { tipo: 'PASSKEY_NO_SOPORTADA', mensaje: ERRORES_AREA.login.PASSKEY_NO_SOPORTADA };
                }
                if (!credencialLogin.correo) {
                    throw { tipo: 'CAMPOS_INCOMPLETOS', mensaje: 'Escribe tu correo para localizar tu cuenta.' };
                }

                rastreadorPasskey.registrarPaso('SOLICITANDO_OPCIONES', 'Consultando /api/passkeys/login/opciones');
                const { options, key, disponible } = await conectarEndpoint('/api/passkeys/login/opciones', 'POST', {
                    correo: credencialLogin.correo,
                });
                if (!disponible) {
                    throw { tipo: 'PASSKEY_NO_REGISTRADA', mensaje: ERRORES_AREA.login.PASSKEY_NO_REGISTRADA };
                }

                rastreadorPasskey.registrarPaso('ASERCION_BIOMETRICA', 'Invocando navigator.credentials.get()');
                const asercion = await navigator.credentials.get({ publicKey: passkeysHelper.prepOptions(options) });

                rastreadorPasskey.registrarPaso('VERIFICANDO_PASSKEY', 'Enviando aserción a /api/passkeys/login/verificar');
                const verificacion = await conectarEndpoint(
                    '/api/passkeys/login/verificar',
                    'POST',
                    { correo: credencialLogin.correo, credential: passkeysHelper.serial(asercion) },
                    { 'X-Passkey-Challenge': key }
                );

                const rolAsignado = normalizarRol(verificacion?.rol || ROLES_SISTEMA.CLIENTE);
                const destino = verificacion?.redirect_url || (ROLES_STAFF.includes(rolAsignado) ? '/panel/pedidos' : '/menu');
                const accesoDestino = validarAccesoBloque(destino, rolAsignado);
                if (!accesoDestino.permitido) throw { tipo: 'PERMISO_DESTINO', mensaje: accesoDestino.motivo };

                rastreadorPasskey.registrarPaso('LOGIN_PASSKEY_OK', `Acceso concedido (${rolAsignado}) -> ${destino}`);
                location.href = destino;
            } catch (error) {
                const esCancelacion = error?.name === 'NotAllowedError' || error?.name === 'AbortError';
                const errorNormalizado = esCancelacion ? { ...error, tipo: 'PASSKEY_CANCELADA' } : error;
                const resolucion = resolverSituacionEnCatch({
                    area: 'login',
                    ruta: rutaActual,
                    rolUsuario: ROLES_SISTEMA.INVITADO,
                    error: errorNormalizado,
                    rastreador: rastreadorPasskey,
                    acciones: {
                        ocultarBotonPasskey: () => { btnPasskey.hidden = true; },
                        sugerirPassword: () => document.getElementById('contrasena')?.focus(),
                        enfocarCampoFaltante: () => document.getElementById('correo')?.focus(),
                    },
                });
                mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
            }
        });
    }

    return rastreador;
}

export function initCuenta(rolActual = ROLES_SISTEMA.CLIENTE) {
    const btnRegistrar = document.getElementById('passkey-register');
    if (!btnRegistrar) return null;

    const rastreador = crearRastreadorVal('credencial', 'PublicKeyCredential', null, '/cuenta');

    btnRegistrar.addEventListener('click', async () => {
        try {
            const acceso = validarAccesoBloque('/cuenta', rolActual);
            if (!acceso.permitido) throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
            if (!window.PublicKeyCredential) {
                throw { tipo: 'PASSKEY_NO_SOPORTADA', mensaje: ERRORES_AREA.login.PASSKEY_NO_SOPORTADA };
            }

            rastreador.registrarPaso('OPCIONES_REGISTRO', 'Solicitando opciones a /api/passkeys/registro/opciones');
            const { options, key } = await conectarEndpoint('/api/passkeys/registro/opciones', 'POST');

            rastreador.registrarPaso('CREANDO_CREDENCIAL', 'Invocando navigator.credentials.create()');
            const credencial = await navigator.credentials.create({ publicKey: passkeysHelper.prepOptions(options) });

            rastreador.registrarPaso('VERIFICANDO_REGISTRO', 'Enviando credencial a /api/passkeys/registro/verificar');
            const verificacion = await conectarEndpoint(
                '/api/passkeys/registro/verificar',
                'POST',
                { credential: passkeysHelper.serial(credencial), nombre_dispositivo: 'Dispositivo personal' },
                { 'X-Passkey-Challenge': key }
            );

            switch (verificacion.status) {
                case 200:
                case 201:
                    rastreador.registrarPaso('PASSKEY_REGISTRADA', 'Passkey guardada en BD');
                    mostrarAlertaGlobal('¡Passkey registrada! Ya puedes usar biometría para iniciar sesión.', 'exito');
                    break;
                default:
                    throw { tipo: 'PASSKEY' };
            }
        } catch (error) {
            const esCancelacion = error?.name === 'NotAllowedError' || error?.name === 'AbortError';
            const errorNormalizado = esCancelacion ? { ...error, tipo: 'PASSKEY_CANCELADA' } : error;
            const resolucion = resolverSituacionEnCatch({
                area: 'cuenta',
                ruta: '/cuenta',
                rolUsuario: rolActual,
                error: errorNormalizado,
                rastreador,
                acciones: {
                    redirigir: (url) => { location.href = url; },
                    ocultarBotonPasskey: () => { btnRegistrar.hidden = true; },
                },
            });
            mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
        }
    });

    return rastreador;
}


// 6. CARRITO CONECTADO A PERMISOS, ESTADO DE PLATILLOS Y TRY / CATCH

class CarritoElite {
    constructor(rolUsuario = ROLES_SISTEMA.INVITADO) {
        this.rolUsuario = normalizarRol(rolUsuario);
        this.rastreador = crearRastreadorVal('pedido', 'PayloadPedido', null, '/carrito');
        this.items = this.leer();
        this.crearUI();
        this.render();
    }

    leer() {
        try {
            return JSON.parse(localStorage.getItem('elite_cart_v1') || '[]');
        } catch {
            return [];
        }
    }

    guardar() {
        try {
            localStorage.setItem('elite_cart_v1', JSON.stringify(this.items));
        } catch {
            // Ignorado si storage está bloqueado
        }
        this.render();
    }

    agregar(p) {
        try {
            const validacion = validarAccionPlatillo(p, 'agregar_carrito', this.rolUsuario, '/carrito');
            if (!validacion.ok) {
                throw { tipo: validacion.tipo, mensaje: validacion.mensaje, platillo: p };
            }

            const nombre = p.nombre_platillo || p.nombre || 'Platillo';
            const idPlatillo = p.id_platillo ?? p.id ?? null;
            const found = this.items.find((x) => x.id_platillo === idPlatillo && x.nombre === nombre);

            if (found) {
                found.cantidad++;
            } else {
                this.items.push({
                    id_platillo: idPlatillo,
                    nombre,
                    precio: Number(p.precio) || 0,
                    cantidad: 1,
                    agotado: validacion.info.agotado,
                    oculto: validacion.info.oculto,
                });
            }

            this.rastreador.registrarPaso('ITEM_AGREGADO', `Agregado "${nombre}" al carrito`, this.items);
            this.guardar();
            this.aviso(`${nombre} agregado al carrito`);
        } catch (error) {
            const resolucion = resolverSituacionEnCatch({
                area: 'carrito',
                ruta: '/carrito',
                rolUsuario: this.rolUsuario,
                error,
                rastreador: this.rastreador,
            });
            this.aviso(resolucion.mensaje);
            mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
        }
    }

    crearUI() {
        const box = document.createElement('aside');
        box.id = 'elite-cart';
        box.innerHTML = `<button class="elite-cart-toggle" aria-expanded="false">🛒 <span id="elite-cart-count">0</span></button><section class="elite-cart-panel" hidden><header><strong>Tu pedido</strong><button class="elite-cart-close" aria-label="Cerrar">×</button></header><div class="elite-cart-items"></div><footer><strong>Total <span id="elite-cart-total"></span></strong><button class="elite-cart-clear">Vaciar carrito</button><button class="elite-cart-checkout">Confirmar pedido</button><small>Los pedidos se guardan en la base de datos y suman puntos de lealtad. Requiere iniciar sesión.</small></footer></section><div class="elite-cart-toast" role="status"></div>`;
        document.body.append(box);
        this.box = box;
        box.querySelector('.elite-cart-toggle').onclick = () => {
            const panel = box.querySelector('.elite-cart-panel');
            panel.hidden = !panel.hidden;
            box.querySelector('.elite-cart-toggle').setAttribute('aria-expanded', String(!panel.hidden));
        };
        box.querySelector('.elite-cart-close').onclick = () => { box.querySelector('.elite-cart-panel').hidden = true; };
        box.querySelector('.elite-cart-clear').onclick = () => { this.items = []; this.guardar(); };
        box.querySelector('.elite-cart-checkout').onclick = () => this.checkout();
    }

    render() {
        if (!this.box) return;
        const items = this.box.querySelector('.elite-cart-items');
        items.replaceChildren();
        let total = 0;
        let count = 0;

        this.items.forEach((item, i) => {
            total += item.precio * item.cantidad;
            count += item.cantidad;
            const row = document.createElement('div');
            row.className = 'elite-cart-row';
            row.innerHTML = `<div><strong></strong><small></small></div><div class="elite-cart-actions"><button data-act="minus">−</button><span>${item.cantidad}</span><button data-act="plus">＋</button><button data-act="remove" aria-label="Eliminar">×</button></div>`;
            row.querySelector('strong').textContent = item.nombre;
            row.querySelector('small').textContent = item.precio.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
            row.querySelectorAll('button').forEach((b) => {
                b.onclick = () => {
                    const act = b.dataset.act;
                    if (act === 'plus') item.cantidad++;
                    else if (act === 'minus') { item.cantidad--; if (item.cantidad <= 0) this.items.splice(i, 1); }
                    else this.items.splice(i, 1);
                    this.guardar();
                };
            });
            items.append(row);
        });

        this.box.querySelector('#elite-cart-count').textContent = count;
        this.box.querySelector('#elite-cart-total').textContent = total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    }

    async checkout() {
        const mesaRaw = new URLSearchParams(location.search).get('mesa');
        let mesaLimpia = mesaRaw;
        const pedido = {
            items: this.items.map((i) => ({ id_platillo: i.id_platillo, cantidad: i.cantidad, agotado: i.agotado, oculto: i.oculto })),
            notas: null,
            codigo_mesa: mesaRaw,
        };
        this.rastreador.registrarPaso('INICIO_CHECKOUT', 'Validando carrito antes de enviar', pedido);

        try {
            const acceso = validarAccesoBloque('/carrito', this.rolUsuario);
            if (!acceso.permitido) throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };

            switch (true) {
                case !this.items.length:
                    throw { tipo: 'VACIO', mensaje: ERRORES_AREA.carrito.VACIO };
                case this.items.some((i) => !i.id_platillo):
                    throw { tipo: 'DEMO', mensaje: ERRORES_AREA.carrito.DEMO };
                case this.items.some((i) => !Number.isInteger(Number(i.cantidad)) || Number(i.cantidad) <= 0):
                    throw { tipo: 'CANTIDAD_INVALIDA', mensaje: ERRORES_AREA.carrito.CANTIDAD_INVALIDA };
                case this.items.some((i) => !validarAccionPlatillo(i, 'confirmar_pedido', this.rolUsuario, '/carrito').ok):
                    throw { tipo: 'PLATILLO_AGOTADO', mensaje: ERRORES_AREA.carrito.PLATILLO_AGOTADO };
            }

            if (mesaRaw && !/^[A-Za-z0-9_-]{1,24}$/.test(mesaRaw.trim())) {
                mesaLimpia = null;
                this.aviso(ERRORES_AREA.carrito.MESA_INVALIDA);
            }

            const notas = prompt('¿Alguna indicación para tu pedido? (opcional)', '') ?? null;
            if (notas === null) return;

            const payloadFinal = {
                items: this.items.map((i) => ({ id_platillo: i.id_platillo, cantidad: i.cantidad })),
                notas,
                codigo_mesa: mesaLimpia,
            };
            this.rastreador.registrarPaso('ENVIANDO_PEDIDO', 'Enviando POST /api/pedidos', payloadFinal);

            const r = await fetch('/api/pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payloadFinal),
            });

            if (r.status === 401) {
                throw { status: 401, mensaje: ERRORES_AREA.carrito.SESION };
            }

            const data = await r.json();
            if (!r.ok) {
                const errHttp = new Error(data.detail || ERRORES_AREA.carrito.DEFAULT);
                errHttp.status = r.status;
                errHttp.detail = data.detail;
                throw errHttp;
            }

            this.rastreador.registrarPaso('PEDIDO_CONFIRMADO', `Pedido #${data.id_pedido} confirmado`, data);
            this.items = [];
            this.guardar();
            this.aviso(`Pedido #${data.id_pedido} confirmado · ${data.puntos} puntos`);
        } catch (e) {
            const resolucion = resolverSituacionEnCatch({
                area: 'carrito',
                ruta: '/carrito',
                rolUsuario: this.rolUsuario,
                error: e,
                rastreador: this.rastreador,
                acciones: {
                    redirigir: (url) => { setTimeout(() => { location.href = url; }, 900); },
                    depurarNoDisponibles: () => {
                        this.items = this.items.filter((i) => validarAccionPlatillo(i, 'confirmar_pedido', this.rolUsuario, '/carrito').ok);
                        this.guardar();
                    },
                    sanitizarCantidades: () => {
                        this.items = this.items.filter((i) => Number.isInteger(Number(i.cantidad)) && Number(i.cantidad) > 0);
                        this.guardar();
                    },
                },
            });
            this.aviso(resolucion.mensaje);
            mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
        }
    }

    aviso(t) {
        const toast = this.box.querySelector('.elite-cart-toast');
        toast.textContent = t;
        toast.classList.add('visible');
        setTimeout(() => toast.classList.remove('visible'), 1800);
    }
}

const rolActualGlobal = normalizarRol(document.body?.dataset?.rol || ROLES_SISTEMA.INVITADO);
const carritoElite = new CarritoElite(rolActualGlobal);


// 7. MENÚ CONECTADO A <tarjeta-platillo>, <modal-producto>, PERMISOS Y TRY/CATCH

class AplicacionRestaurante {
    constructor(contenedor, rolUsuario = ROLES_SISTEMA.INVITADO) {
        this.contenedor = contenedor;
        this.rolUsuario = normalizarRol(rolUsuario);
        this.rutaActual = window.location.pathname || '/menu';
        this.soloDestacados = contenedor.hasAttribute('data-destacados');
        this.limite = Number(contenedor.dataset.limite) || 0;
        this.conFiltros = contenedor.hasAttribute('data-filtros');
        this.rastreador = crearRastreadorVal('platillos', 'ListaPlatillos[]', [], this.rutaActual);
        this.platillos = [];
        this.categoriaActiva = '';
        this.instanciaPopover = new ModalProducto();
        document.body.appendChild(this.instanciaPopover);
    }

    async inicializar() {
        this.contenedor.addEventListener('ver-nutricion', (e) => {
            const { datos, x, y } = e.detail;
            const check = validarAccionPlatillo(datos, 'ver_nutricion', this.rolUsuario, this.rutaActual);
            if (!check.ok) {
                mostrarAlertaGlobal(check.mensaje, 'advertencia');
                return;
            }
            this.instanciaPopover.mostrarPopover(datos, x, y);
        });
        this.contenedor.addEventListener('ocultar-nutricion', () => this.instanciaPopover.ocultarPopover());
        this.contenedor.addEventListener('agregar-carrito', (e) => carritoElite.agregar(e.detail));

        let platillos;
        let catalogoRespaldo = false;

        try {
            const acceso = validarAccesoBloque(this.rutaActual, this.rolUsuario);
            if (!acceso.permitido) throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };

            this.rastreador.registrarPaso('CONSULTA_API_MENU', 'Cargando platillos desde API');
            platillos = await this.cargar(this.soloDestacados ? '?destacados=true' : '');
            if (this.soloDestacados && platillos.length === 0) platillos = await this.cargar('');
            platillos = filtrarPlatillosPorRolYRuta(platillos, this.rolUsuario, this.rutaActual);
            this.rastreador.registrarPaso('PLATILLOS_CARGADOS', `Cargados ${platillos.length} platillos`, platillos);
        } catch (error) {
            const resolucion = resolverSituacionEnCatch({
                area: 'menu',
                ruta: this.rutaActual,
                rolUsuario: this.rolUsuario,
                error,
                rastreador: this.rastreador,
                acciones: {
                    activarRespaldoDemo: () => {
                        platillos = CATALOGO_DEMO.map((p) => ({ ...p, es_demo: true }));
                        catalogoRespaldo = true;
                        this.rastreador.registrarPaso('MODO_DEMO_ACTIVO', `Respaldo demo (${platillos.length} ítems)`, platillos);
                    },
                },
            });
            if (!catalogoRespaldo) {
                mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
                platillos = [];
            }
        }

        this.platillos = this.limite ? platillos.slice(0, this.limite) : platillos;
        if (catalogoRespaldo) this.mostrarAvisoRespaldo();
        if (this.conFiltros) this.montarFiltros();
        this.mostrar();
    }

    async cargar(consulta) {
        const respuesta = await fetch(`/api/platillos/${consulta}`);
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        return respuesta.json();
    }

    mostrarAvisoRespaldo() {
        const aviso = document.createElement('p');
        aviso.className = 'catalogo-aviso-respaldo';
        aviso.setAttribute('role', 'status');
        aviso.textContent = ERRORES_AREA.menu.API_CAIDA;
        this.contenedor.parentElement.insertBefore(aviso, this.contenedor);
    }

    montarFiltros() {
        const contenedorChips = document.getElementById('filtros-menu');
        const buscador = document.getElementById('buscar-platillo');
        const categorias = ['', ...new Set(this.platillos.map((p) => p.categoria).filter(Boolean))];

        contenedorChips?.replaceChildren(...categorias.map((categoria) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'body-chip' + (categoria === this.categoriaActiva ? ' body-chip--activo' : '');
            chip.textContent = categoria || 'Todos';
            chip.addEventListener('click', () => {
                this.categoriaActiva = categoria;
                contenedorChips.querySelectorAll('.body-chip').forEach((c) => c.classList.toggle('body-chip--activo', c === chip));
                this.mostrar();
            });
            return chip;
        }));
        buscador?.addEventListener('input', () => this.mostrar());
    }

    mostrar() {
        const texto = (document.getElementById('buscar-platillo')?.value || '').trim().toLowerCase();
        const visibles = this.platillos.filter((p) =>
            (!this.categoriaActiva || p.categoria === this.categoriaActiva) &&
            (!texto || [p.nombre_platillo, p.descripcion, p.ingredientes].some((campo) => (campo || '').toLowerCase().includes(texto))));

        const conteo = document.getElementById('conteo-menu');
        if (conteo) conteo.textContent = `${visibles.length} platillo${visibles.length === 1 ? '' : 's'}`;

        if (visibles.length === 0) {
            this.contenedor.textContent = ERRORES_AREA.menu.SIN_DATOS;
            return;
        }
        this.contenedor.replaceChildren(...visibles.map((platillo) => {
            const tarjeta = document.createElement('tarjeta-platillo');
            const estado = inspeccionarEstadoPlatillo(platillo);
            tarjeta.dataset.estadoPlatillo = estado.estado;
            tarjeta.toggleAttribute('agotado', estado.agotado);
            tarjeta.toggleAttribute('destacado', estado.destacado);
            tarjeta.configurarDatos(platillo);
            return tarjeta;
        }));
    }
}


// 8. ARRANQUE DE TODAS LAS SECCIONES EN APP.JS

initRegistro(rolActualGlobal);
initLogin();
initCuenta(rolActualGlobal);

const contenedor = document.getElementById('contenedor-platillos');
if (contenedor) new AplicacionRestaurante(contenedor, rolActualGlobal).inicializar();
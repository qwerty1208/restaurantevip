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
        CREDENCIALES:         'Correo o contraseña incorrectos.',
        INACTIVO:             'Tu cuenta está desactivada o no tiene permiso para esa ruta.',
        PASSKEY:              'Autenticación biométrica fallida o sin Passkey registrada.',
        PASSKEY_NO_SOPORTADA: 'Este navegador o dispositivo no admite Passkeys.',
        PASSKEY_NO_REGISTRADA:'Esta cuenta aún no tiene Passkey registrada. Entra con contraseña y actívala en Mi cuenta.',
        PASSKEY_CANCELADA:    'Se canceló la verificación biométrica en el dispositivo.',
        CAMPOS_INCOMPLETOS:   'Ingresa tu correo y contraseña para continuar.',
        PERMISO_DESTINO:      'Tu cuenta autenticó, pero no tiene permiso para acceder a la ruta destino.',
        CONEXION:             'Sin conexión con el servicio de autenticación.',
        SERVIDOR:             'El servicio de autenticación respondió con error interno.',
        DEFAULT:              'Error al iniciar sesión.',
    },
    cuenta: {
        SESION:               'Tu sesión expiró. Vuelve a iniciar sesión.',
        PASSKEY:              'No se pudo registrar la Passkey en este dispositivo.',
        PASSKEY_DUPLICADA:    'Este dispositivo ya tiene una Passkey vinculada a tu cuenta.',
        PASSKEY_CANCELADA:    'Se canceló el registro biométrico en el dispositivo.',
        ACTUALIZACION:        'No se pudieron guardar los cambios de perfil.',
        PERMISO_ROL:          'Tu rol actual no tiene acceso a esta sección de cuenta.',
        CONEXION:             'Sin conexión al actualizar los datos de tu cuenta.',
        DEFAULT:              'No se pudieron actualizar los datos de tu cuenta.',
    },
    menu: {
        API_CAIDA:            'API no disponible; cargando catálogo de demostración local.',
        SIN_DATOS:            'No hay platillos que coincidan con el filtro seleccionado.',
        PLATILLO_AGOTADO:     'Este platillo está agotado por el momento.',
        PLATILLO_NO_DISP:     'Este platillo no está disponible en este horario o categoría.',
        PLATILLO_OCULTO:      'Este platillo está oculto para el público general.',
        PERMISO_EDICION:      'Solo Chef o Administrador pueden modificar o destacar platillos.',
        PERMISO_ELIMINAR:     'Solo Administrador puede eliminar platillos del menú.',
        ACCION_NO_PERMITIDA:  'La acción solicitada sobre el platillo no está permitida en este bloque.',
        DEFAULT:              'Error al cargar o gestionar el menú.',
    },
    carrito: {
        VACIO:                'Agrega al menos un platillo antes de confirmar el pedido.',
        DEMO:                 'El catálogo de demostración no permite confirmar pedidos reales. Conecta la base de datos.',
        SESION:               'Inicia sesión para confirmar tu pedido y acumular puntos.',
        PLATILLO_AGOTADO:     'Uno o más platillos de tu carrito se agotaron. Revísalos antes de confirmar.',
        PLATILLO_OCULTO:      'Uno o más platillos de tu carrito ya no están disponibles en el menú.',
        CANTIDAD_INVALIDA:    'La cantidad de cada platillo debe ser un número entero mayor a cero.',
        MESA_INVALIDA:        'El código de mesa indicado no es válido; se enviará sin mesa asignada.',
        PERMISO_ROL:          'Tu rol actual no tiene permiso para confirmar pedidos en este bloque.',
        CONEXION:             'Sin conexión al registrar el pedido. Tu carrito se conserva intacto.',
        DEFAULT:              'Error al registrar el pedido en la base de datos.',
    },
    pedidos: {
        CARGA:                'No se pudo cargar la lista de pedidos del panel.',
        ESTADO:               'No fue posible actualizar el estado del pedido.',
        ESTADO_INVALIDO:      'La transición de estado solicitada no está permitida.',
        PEDIDO_NO_ENCONTRADO: 'El pedido seleccionado ya no existe o fue removido.',
        PERMISO_OPERACION:    'Solo Mesero, Chef o Administrador pueden operar el panel de pedidos.',
        SOCKET:               'Conexión en tiempo real perdida; reconectando automáticamente...',
        SOCKET_FALLBACK:      'WebSocket no disponible; usando actualización periódica de respaldo.',
        DEFAULT:              'Error en el módulo operativo de pedidos.',
    },
    reservaciones: {
        CARGA:                'No se pudieron cargar las reservaciones disponibles.',
        CREACION:             'No fue posible registrar tu reservación.',
        CANCELACION:          'No fue posible cancelar o modificar la reservación.',
        FECHA_INVALIDA:       'Selecciona una fecha y hora válida para la reservación.',
        COMENSALES_INVALIDOS: 'Indica un número válido de comensales.',
        PERMISO_ROL:          'Tu rol no tiene permiso para gestionar reservaciones en esta ruta.',
        CONEXION:             'Sin conexión con el módulo de reservaciones.',
        DEFAULT:              'Error en el módulo de reservaciones.',
    },
    cuentas: {
        CARGA:                'No se pudo cargar el listado de cuentas y roles.',
        ACTUALIZACION_ROL:    'No fue posible actualizar el rol de la cuenta.',
        ESTADO_CUENTA:        'No fue posible cambiar el estado activo/inactivo de la cuenta.',
        ROL_INVALIDO:         'El rol seleccionado no es válido en el sistema.',
        PERMISO_ADMIN:        'Solo el rol Administrador puede gestionar cuentas y roles.',
        AUTO_BLOQUEO:         'No puedes desactivar ni quitar privilegios críticos a tu propia cuenta activa.',
        DEFAULT:              'Error en la administración de cuentas.',
    },
};


// 2. CONSTANTES DE ROLES, ESTADOS DE PLATILLO, PEDIDO Y RESERVACIÓN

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

export const ESTADOS_PEDIDO = Object.freeze([
    'recibido',
    'preparando',
    'listo',
    'entregado',
    'cancelado',
]);

export const TRANSICIONES_PEDIDO = Object.freeze({
    recibido:   ['preparando', 'listo', 'entregado', 'cancelado'],
    preparando: ['listo', 'entregado', 'cancelado'],
    listo:      ['entregado', 'cancelado'],
    entregado:  [],
    cancelado:  ['recibido'],
});

export const ESTADOS_RESERVACION = Object.freeze([
    'pendiente',
    'confirmada',
    'completada',
    'cancelada',
]);


// 3. RASTREADOR DE VARIABLES (VAL) Y REGISTRO CENTRAL DE TRAZAS
// Cada variable conserva su tipo, valor, estado actual, errores y pasos.

export const REGISTRO_GLOBAL_VALS = [];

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
    if (REGISTRO_GLOBAL_VALS.length > 250) {
        REGISTRO_GLOBAL_VALS.shift();
    }

    return {
        get data() {
            return val;
        },
        registrarPaso(etapa, resumen, nuevoValor = undefined) {
            if (nuevoValor !== undefined) {
                val.valor = clonarSeguro(nuevoValor);
            }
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
        resumenCompacto() {
            return {
                nombre: val.nombre,
                tipo: val.tipo,
                ruta: val.ruta,
                estado: val.estado,
                pasos: val.traza.length,
                ultimoError: val.ultimoError,
            };
        },
    };
}

export function clonarSeguro(valor) {
    if (valor === null || valor === undefined || typeof valor !== 'object') {
        return valor;
    }
    if (typeof structuredClone === 'function') {
        try {
            return structuredClone(valor);
        } catch {
            // Continúa con respaldo manual
        }
    }
    if (Array.isArray(valor)) {
        return valor.map((item) => clonarSeguro(item));
    }
    const copia = {};
    for (const [k, v] of Object.entries(valor)) {
        copia[k] = clonarSeguro(v);
    }
    return copia;
}


// 4. CLASIFICACIÓN POR BLOQUE DE RUTA, ROLES Y ESTADO DE PLATILLOS

export const REGLAS_RUTA = {
    '/registro': {
        bloque: 'auth_publico',
        areaError: 'registro',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: false,
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: [],
        rutaFallbackSinPermiso: '/menu',
    },
    '/login': {
        bloque: 'auth_publico',
        areaError: 'login',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: false,
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: [],
        rutaFallbackSinPermiso: '/menu',
    },
    '/cuenta': {
        bloque: 'cliente',
        areaError: 'cuenta',
        rolesPermitidos: ['cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: true,
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: [],
        rutaFallbackSinPermiso: '/login',
    },
    '/menu': {
        bloque: 'catalogo_publico',
        areaError: 'menu',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: false,
        requierePlatillos: true,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: ['ver_detalle', 'ver_nutricion', 'filtrar', 'buscar', 'agregar_carrito'],
        rutaFallbackSinPermiso: '/login',
    },
    '/carrito': {
        bloque: 'pedidos_cliente',
        areaError: 'carrito',
        rolesPermitidos: ['cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: false,
        requierePlatillos: true,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: ['agregar_carrito', 'ajustar_cantidad', 'quitar_item', 'confirmar_pedido'],
        rutaFallbackSinPermiso: '/login',
    },
    '/reservaciones': {
        bloque: 'reservaciones_cliente',
        areaError: 'reservaciones',
        rolesPermitidos: ['invitado', 'cliente', 'mesero', 'chef', 'administrador'],
        requiereAutenticacion: false,
        requierePlatillos: false,
        permitePlatillosAgotados: false,
        permitePlatillosOcultos: false,
        accionesPlatilloPermitidas: [],
        rutaFallbackSinPermiso: '/login',
    },
    '/panel/pedidos': {
        bloque: 'operacion_personal',
        areaError: 'pedidos',
        rolesPermitidos: ['mesero', 'chef', 'administrador'],
        requiereAutenticacion: true,
        requierePlatillos: false,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        accionesPlatilloPermitidas: ['consultar_pedido'],
        rutaFallbackSinPermiso: '/menu',
    },
    '/panel/menu': {
        bloque: 'gestion_menu',
        areaError: 'menu',
        rolesPermitidos: ['chef', 'administrador'],
        requiereAutenticacion: true,
        requierePlatillos: true,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        accionesPlatilloPermitidas: [
            'ver_detalle',
            'ver_nutricion',
            'crear_platillo',
            'editar_menu',
            'marcar_agotado',
            'marcar_disponible',
            'destacar',
            'ocultar_platillo',
            'eliminar_platillo',
        ],
        rutaFallbackSinPermiso: '/menu',
    },
    '/panel/cuentas': {
        bloque: 'administracion',
        areaError: 'cuentas',
        rolesPermitidos: ['administrador'],
        requiereAutenticacion: true,
        requierePlatillos: false,
        permitePlatillosAgotados: true,
        permitePlatillosOcultos: true,
        accionesPlatilloPermitidas: [],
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
    if (oculto) {
        estado = ESTADOS_PLATILLO.OCULTO;
    } else if (agotado) {
        estado = ESTADOS_PLATILLO.AGOTADO;
    } else if (destacado) {
        estado = ESTADOS_PLATILLO.DESTACADO;
    }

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

    if (Array.isArray(regla.accionesPlatilloPermitidas) && regla.accionesPlatilloPermitidas.length > 0) {
        if (!regla.accionesPlatilloPermitidas.includes(accion)) {
            return {
                ok: false,
                tipo: 'ACCION_NO_PERMITIDA',
                mensaje: ERRORES_AREA.menu.ACCION_NO_PERMITIDA,
                info,
            };
        }
    }

    switch (accion) {
        case 'agregar_carrito':
        case 'confirmar_pedido':
        case 'ajustar_cantidad':
            if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) {
                return {
                    ok: false,
                    tipo: 'PLATILLO_OCULTO',
                    mensaje: ERRORES_AREA.menu.PLATILLO_OCULTO,
                    info,
                };
            }
            if (info.agotado && !regla.permitePlatillosAgotados && !esStaffMenu) {
                return {
                    ok: false,
                    tipo: 'PLATILLO_AGOTADO',
                    mensaje: ERRORES_AREA.carrito.PLATILLO_AGOTADO,
                    info,
                };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'ver_detalle':
        case 'ver_nutricion':
        case 'filtrar':
        case 'buscar':
        case 'consultar_pedido':
        case 'quitar_item':
            if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) {
                return {
                    ok: false,
                    tipo: 'PLATILLO_NO_DISP',
                    mensaje: ERRORES_AREA.menu.PLATILLO_NO_DISP,
                    info,
                };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'crear_platillo':
        case 'editar_menu':
        case 'marcar_agotado':
        case 'marcar_disponible':
        case 'destacar':
        case 'ocultar_platillo':
            if (!esStaffMenu) {
                return {
                    ok: false,
                    tipo: 'PERMISO_EDICION',
                    mensaje: ERRORES_AREA.menu.PERMISO_EDICION,
                    info,
                };
            }
            return { ok: true, tipo: 'PERMITIDO', mensaje: null, info };

        case 'eliminar_platillo':
            if (!esAdmin) {
                return {
                    ok: false,
                    tipo: 'PERMISO_ELIMINAR',
                    mensaje: ERRORES_AREA.menu.PERMISO_ELIMINAR,
                    info,
                };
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
        if (info.oculto && !esStaffMenu && !regla.permitePlatillosOcultos) {
            return false;
        }
        return true;
    });
}



// Resuelve el contexto automáticamente según área, ruta, rol y código/tipo.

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

    if (rastreador) {
        rastreador.registrarError(error);
    }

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
                case 'CONEXION':
                case 0:
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CONEXION };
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
                    acciones.bloquearControlesStaff?.(rolUsuario);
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
                    acciones.abrirPanelCarrito?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.VACIO };
                case 'DEMO':
                    acciones.limpiarItemsDemo?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.DEMO };
                case 'PLATILLO_AGOTADO':
                case 'PLATILLO_OCULTO':
                    acciones.depurarNoDisponibles?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.mensaje || diccionarioArea.PLATILLO_AGOTADO };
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
                case 404:
                    acciones.recargarListado?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.detail || diccionarioArea.PEDIDO_NO_ENCONTRADO };
                case 'SOCKET':
                    acciones.activarReconexionWs?.();
                    return { resuelto: true, nivel: 'advertencia', mensaje: diccionarioArea.SOCKET };
                case 'ESTADO_INVALIDO':
                case 400:
                case 422:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.mensaje || diccionarioArea.ESTADO_INVALIDO };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.CARGA };
            }

        case 'reservaciones':
            switch (codigo) {
                case 401:
                    acciones.redirigir?.('/login');
                    return { resuelto: true, nivel: 'error', mensaje: ERRORES_AREA.cuenta.SESION };
                case 'PERMISO_USUARIO':
                case 403:
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_ROL };
                case 'FECHA_INVALIDA':
                case 'COMENSALES_INVALIDOS':
                case 400:
                case 422:
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.detail || error.mensaje || diccionarioArea.CREACION };
                case 'CONEXION':
                case 0:
                    return { resuelto: true, nivel: 'error', mensaje: diccionarioArea.CONEXION };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.DEFAULT };
            }

        case 'cuentas':
            switch (codigo) {
                case 401:
                    acciones.redirigir?.('/login');
                    return { resuelto: true, nivel: 'error', mensaje: ERRORES_AREA.cuenta.SESION };
                case 'PERMISO_USUARIO':
                case 403:
                    acciones.redirigir?.(regla.rutaFallbackSinPermiso || '/menu');
                    return { resuelto: true, nivel: 'error', mensaje: error.mensaje || diccionarioArea.PERMISO_ADMIN };
                case 'ROL_INVALIDO':
                case 'AUTO_BLOQUEO':
                case 400:
                case 422:
                    return { resuelto: true, nivel: 'advertencia', mensaje: error.detail || error.mensaje || diccionarioArea.ROL_INVALIDO };
                default:
                    return { resuelto: true, nivel: 'error', mensaje: error.detail || error.message || diccionarioArea.DEFAULT };
            }

        default:
            return { resuelto: true, nivel: 'error', mensaje: error?.message || 'Ocurrió un error inesperado.' };
    }
}

// ----------------------------------------------------------------------------
// 6. FORMATO Y CLIENTE HTTP CENTRALIZADO
// ----------------------------------------------------------------------------
export function formatoMoneda(valor) {
    return Number(valor || 0).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN',
    });
}

export function formatoFechaHora(valor) {
    if (!valor) return '—';
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? String(valor) : fecha.toLocaleString('es-MX');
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
        try {
            datos = JSON.parse(texto);
        } catch {
            datos = texto;
        }
    }

    if (!respuesta.ok) {
        const detalle = (typeof datos === 'object' && datos !== null && (datos.detail || datos.message))
            || (typeof datos === 'string' && datos)
            || `Error HTTP ${respuesta.status}`;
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


// 7. HELPERS WEBAUTHN / PASSKEYS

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


// 8. RECORRIDOS SECCIONADOS POR RUTA (CON VAL, PERMISOS, TRY/CATCH Y SWITCH)


// 8.1 RUTA /registro -> val registro: DatosRegistro
export function initRegistro(mostrarAlerta, rolActual = ROLES_SISTEMA.INVITADO) {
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
            if (!acceso.permitido) {
                throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
            }
            rastreador.registrarPaso('PERMISO_VALIDADO', `Bloque /registro habilitado para rol ${acceso.rol}`);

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
                    rastreador.registrarPaso('REGISTRO_EXITOSO', 'Cuenta creada y persistida en BD', {
                        nombre: datosRegistro.nombre,
                        correo: datosRegistro.correo,
                        telefono: datosRegistro.telefono,
                    });
                    mostrarAlerta(respuesta.mensaje || 'Cuenta creada correctamente.', 'exito');
                    if (respuesta.redirect_url) {
                        setTimeout(() => { window.location.href = respuesta.redirect_url; }, 700);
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
                    redirigir: (url) => { window.location.href = url; },
                    enfocarCampoFaltante: () => {
                        const faltante = [form.nombre, form.correo, form.contrasena].find((el) => el && !el.value.trim());
                        faltante?.focus();
                    },
                    enfocarContrasena: () => { form.contrasena?.focus(); },
                    enfocarTelefono: () => { form.telefono?.focus(); },
                    enfocarCorreo: () => { form.correo?.focus(); },
                },
            });
            mostrarAlerta(resolucion.mensaje, resolucion.nivel);
        }
    });

    return rastreador;
}

// 8.2 RUTA /login -> val sesion: CredencialesLogin | val credencialLogin: AsercionWebAuthn
export function initLogin(mostrarAlerta) {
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
                if (!accesoBloque.permitido) {
                    throw { tipo: 'PERMISO_USUARIO', mensaje: accesoBloque.motivo };
                }

                if (!sesion.correo || !sesion.contrasena) {
                    throw { tipo: 'CAMPOS_INCOMPLETOS', mensaje: ERRORES_AREA.login.CAMPOS_INCOMPLETOS };
                }

                rastreador.registrarPaso('AUTENTICANDO_API', 'Enviando POST /api/auth/login');
                const respuesta = await conectarEndpoint('/api/auth/login', 'POST', sesion);

                const rolAsignado = normalizarRol(respuesta?.rol || ROLES_SISTEMA.CLIENTE);
                const destino = respuesta?.redirect_url
                    || (ROLES_STAFF.includes(rolAsignado) ? '/panel/pedidos' : '/menu');

                const accesoDestino = validarAccesoBloque(destino, rolAsignado);
                if (!accesoDestino.permitido) {
                    throw { tipo: 'PERMISO_DESTINO', mensaje: accesoDestino.motivo };
                }

                switch (respuesta.status) {
                    case 200:
                        rastreador.registrarPaso('SESION_ACTIVA', `Rol ${rolAsignado} autenticado -> ${destino}`, {
                            correo: sesion.correo,
                            rol: rolAsignado,
                            destino,
                        });
                        window.location.href = destino;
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
                        enfocarCampoFaltante: () => {
                            const campo = !sesion.correo ? formLogin.correo : formLogin.contrasena;
                            campo?.focus();
                        },
                        limpiarContrasena: () => {
                            if (formLogin.contrasena) formLogin.contrasena.value = '';
                        },
                    },
                });
                mostrarAlerta(resolucion.mensaje, resolucion.nivel);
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
                const { options, key, disponible } = await conectarEndpoint(
                    '/api/passkeys/login/opciones',
                    'POST',
                    { correo: credencialLogin.correo }
                );

                if (!disponible) {
                    throw {
                        tipo: 'PASSKEY_NO_REGISTRADA',
                        mensaje: ERRORES_AREA.login.PASSKEY_NO_REGISTRADA,
                    };
                }

                rastreadorPasskey.registrarPaso('ASERCION_BIOMETRICA', 'Invocando navigator.credentials.get()');
                const asercion = await navigator.credentials.get({
                    publicKey: passkeysHelper.prepOptions(options),
                });

                rastreadorPasskey.registrarPaso('VERIFICANDO_PASSKEY', 'Enviando aserción a /api/passkeys/login/verificar');
                const verificacion = await conectarEndpoint(
                    '/api/passkeys/login/verificar',
                    'POST',
                    {
                        correo: credencialLogin.correo,
                        credential: passkeysHelper.serial(asercion),
                    },
                    { 'X-Passkey-Challenge': key }
                );

                const rolAsignado = normalizarRol(verificacion?.rol || ROLES_SISTEMA.CLIENTE);
                const destino = verificacion?.redirect_url
                    || (ROLES_STAFF.includes(rolAsignado) ? '/panel/pedidos' : '/menu');

                const accesoDestino = validarAccesoBloque(destino, rolAsignado);
                if (!accesoDestino.permitido) {
                    throw { tipo: 'PERMISO_DESTINO', mensaje: accesoDestino.motivo };
                }

                rastreadorPasskey.registrarPaso('LOGIN_PASSKEY_OK', `Acceso concedido (${rolAsignado}) -> ${destino}`);
                window.location.href = destino;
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
                        sugerirPassword: () => { document.getElementById('contrasena')?.focus(); },
                        enfocarCampoFaltante: () => { document.getElementById('correo')?.focus(); },
                    },
                });
                mostrarAlerta(resolucion.mensaje, resolucion.nivel);
            }
        });
    }

    return rastreador;
}

// 8.3 RUTA /cuenta -> val credencial: PublicKeyCredential
export function initCuenta(mostrarAlerta, rolActual = ROLES_SISTEMA.CLIENTE) {
    const btnRegistrar = document.getElementById('passkey-register');
    if (!btnRegistrar) return null;

    const rastreador = crearRastreadorVal('credencial', 'PublicKeyCredential', null, '/cuenta');

    btnRegistrar.addEventListener('click', async () => {
        try {
            const acceso = validarAccesoBloque('/cuenta', rolActual);
            if (!acceso.permitido) {
                throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
            }
            if (!window.PublicKeyCredential) {
                throw { tipo: 'PASSKEY_NO_SOPORTADA', mensaje: ERRORES_AREA.login.PASSKEY_NO_SOPORTADA };
            }

            rastreador.registrarPaso('OPCIONES_REGISTRO', 'Solicitando opciones a /api/passkeys/registro/opciones');
            const { options, key } = await conectarEndpoint('/api/passkeys/registro/opciones', 'POST');

            rastreador.registrarPaso('CREANDO_CREDENCIAL', 'Invocando navigator.credentials.create()');
            const credencial = await navigator.credentials.create({
                publicKey: passkeysHelper.prepOptions(options),
            });

            rastreador.registrarPaso('VERIFICANDO_REGISTRO', 'Enviando credencial a /api/passkeys/registro/verificar', {
                id: credencial?.id,
                tipo: credencial?.type,
            });
            const verificacion = await conectarEndpoint(
                '/api/passkeys/registro/verificar',
                'POST',
                {
                    credential: passkeysHelper.serial(credencial),
                    nombre_dispositivo: 'Dispositivo personal',
                },
                { 'X-Passkey-Challenge': key }
            );

            switch (verificacion.status) {
                case 200:
                case 201:
                    rastreador.registrarPaso('PASSKEY_REGISTRADA', 'Passkey vinculada a la cuenta en BD');
                    mostrarAlerta('¡Passkey registrada! Ya puedes usar biometría para iniciar sesión.', 'exito');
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
                    redirigir: (url) => { window.location.href = url; },
                    ocultarBotonPasskey: () => { btnRegistrar.hidden = true; },
                },
            });
            mostrarAlerta(resolucion.mensaje, resolucion.nivel);
        }
    });

    return rastreador;
}

// 8.4 RUTA /menu -> val platillos: ListaPlatillos[]
export async function cargarPlatillosRuta(
    consulta = '',
    catalogoDemo = [],
    rolUsuario = ROLES_SISTEMA.INVITADO,
    callbacks = {},
    ruta = '/menu'
) {
    const rastreador = crearRastreadorVal('platillos', 'ListaPlatillos[]', [], ruta);
    let platillos = [];

    try {
        const acceso = validarAccesoBloque(ruta, rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        rastreador.registrarPaso('CONSULTA_API_MENU', `Solicitando GET /api/platillos/${consulta}`);
        const respuesta = await conectarEndpoint(`/api/platillos/${consulta}`, 'GET');
        const brutos = Array.isArray(respuesta.data)
            ? respuesta.data
            : (respuesta.items || respuesta.platillos || []);

        platillos = filtrarPlatillosPorRolYRuta(brutos, rolUsuario, ruta);
        rastreador.registrarPaso('PLATILLOS_CARGADOS', `Cargados ${platillos.length} platillos visibles`, platillos);

        switch (true) {
            case platillos.length === 0:
                callbacks.onSinDatos?.(ERRORES_AREA.menu.SIN_DATOS);
                return { platillos: [], modoDemo: false, rastreador };
            default:
                return { platillos, modoDemo: false, rastreador };
        }
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'menu',
            ruta,
            rolUsuario,
            error,
            rastreador,
            acciones: {
                activarRespaldoDemo: () => {
                    const demoLimpio = (Array.isArray(catalogoDemo) ? catalogoDemo : []).map((p) => ({
                        ...p,
                        es_demo: true,
                    }));
                    platillos = filtrarPlatillosPorRolYRuta(demoLimpio, rolUsuario, ruta);
                    rastreador.registrarPaso('MODO_DEMO_ACTIVO', `Respaldo demo cargado (${platillos.length} ítems)`, platillos);
                    callbacks.onRespaldo?.(ERRORES_AREA.menu.API_CAIDA, platillos);
                },
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { platillos, modoDemo: true, rastreador };
    }
}

export function ejecutarAccionPlatilloSegura(
    platillo,
    accion,
    rolUsuario = ROLES_SISTEMA.INVITADO,
    ruta = '/menu',
    callbacks = {}
) {
    const rastreadorAccion = crearRastreadorVal(
        'accionPlatillo',
        'ResultadoAccionPlatillo',
        { platillo, accion, rol: rolUsuario },
        ruta
    );

    try {
        const accesoRuta = validarAccesoBloque(ruta, rolUsuario);
        if (!accesoRuta.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: accesoRuta.motivo, platillo };
        }

        const validacion = validarAccionPlatillo(platillo, accion, rolUsuario, ruta);
        switch (validacion.ok) {
            case true:
                rastreadorAccion.registrarPaso('ACCION_AUTORIZADA', `${accion} permitida para rol ${rolUsuario}`);
                return { ok: true, accion, info: validacion.info, platillo, rastreador: rastreadorAccion };
            case false:
            default:
                throw { tipo: validacion.tipo, mensaje: validacion.mensaje, platillo };
        }
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'menu',
            ruta,
            rolUsuario,
            error,
            rastreador: rastreadorAccion,
            acciones: callbacks,
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return {
            ok: false,
            tipo: error.tipo || 'ESTADO_PLATILLO',
            mensaje: resolucion.mensaje,
            platillo,
            rastreador: rastreadorAccion,
        };
    }
}

// 8.5 RUTA /carrito -> val pedido: PayloadPedido
export async function enviarPedidoRuta(
    pedido,
    rolUsuario = ROLES_SISTEMA.CLIENTE,
    callbacks = {}
) {
    const rastreador = crearRastreadorVal('pedido', 'PayloadPedido', pedido, '/carrito');

    try {
        const acceso = validarAccesoBloque('/carrito', rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        const items = Array.isArray(pedido?.items) ? pedido.items : [];

        switch (true) {
            case items.length === 0:
                throw { tipo: 'VACIO', mensaje: ERRORES_AREA.carrito.VACIO };
            case items.some((item) => !item.id_platillo && !item.id):
                throw { tipo: 'DEMO', mensaje: ERRORES_AREA.carrito.DEMO };
            case items.some((item) => !Number.isInteger(Number(item.cantidad)) || Number(item.cantidad) <= 0):
                throw { tipo: 'CANTIDAD_INVALIDA', mensaje: ERRORES_AREA.carrito.CANTIDAD_INVALIDA };
            case items.some((item) => {
                const v = validarAccionPlatillo(item, 'agregar_carrito', rolUsuario, '/carrito');
                return !v.ok;
            }):
                throw { tipo: 'PLATILLO_AGOTADO', mensaje: ERRORES_AREA.carrito.PLATILLO_AGOTADO };
        }

        const codigoMesaRaw = pedido?.codigo_mesa ?? null;
        const mesaValida = codigoMesaRaw === null || codigoMesaRaw === ''
            ? null
            : (/^[A-Za-z0-9_-]{1,24}$/.test(String(codigoMesaRaw).trim()) ? String(codigoMesaRaw).trim() : '__INVALIDA__');

        if (mesaValida === '__INVALIDA__') {
            throw { tipo: 'MESA_INVALIDA', mensaje: ERRORES_AREA.carrito.MESA_INVALIDA };
        }

        const payloadLimpio = {
            items: items.map((i) => ({
                id_platillo: i.id_platillo ?? i.id,
                cantidad: Number(i.cantidad),
            })),
            notas: pedido?.notas ?? null,
            codigo_mesa: mesaValida,
        };
        rastreador.registrarPaso('ENVIANDO_PEDIDO', 'Enviando POST /api/pedidos', payloadLimpio);

        const resultado = await conectarEndpoint('/api/pedidos', 'POST', payloadLimpio);

        switch (resultado.status) {
            case 200:
            case 201:
                rastreador.registrarPaso('PEDIDO_CONFIRMADO', `Pedido #${resultado.id_pedido} confirmado`, resultado);
                callbacks.onExito?.(resultado);
                return { ok: true, resultado, rastreador };
            default:
                throw { tipo: 'DEFAULT', detail: resultado.detail };
        }
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'carrito',
            ruta: '/carrito',
            rolUsuario,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, mensaje: resolucion.mensaje, error, rastreador };
    }
}

// 8.6 RUTA /panel/pedidos -> val ordenes: ListaPedidos[] | val cambioEstado: PatchEstado
export async function cargarPedidosPanelRuta(rolUsuario = ROLES_SISTEMA.MESERO, callbacks = {}) {
    const rastreador = crearRastreadorVal('ordenes', 'ListaPedidos[]', [], '/panel/pedidos');

    try {
        const acceso = validarAccesoBloque('/panel/pedidos', rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        rastreador.registrarPaso('CARGANDO_ORDENES', 'Consultando GET /api/pedidos/admin/listado');
        const respuesta = await conectarEndpoint('/api/pedidos/admin/listado', 'GET', null, {}, { cache: 'no-store' });
        const ordenes = Array.isArray(respuesta.data)
            ? respuesta.data
            : (respuesta.pedidos || respuesta.items || []);

        rastreador.registrarPaso('ORDENES_LISTAS', `Cargadas ${ordenes.length} órdenes`, ordenes);

        switch (true) {
            case ordenes.length === 0:
                return { ok: true, ordenes: [], rastreador };
            default:
                return { ok: true, ordenes, rastreador };
        }
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'pedidos',
            ruta: '/panel/pedidos',
            rolUsuario,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, ordenes: [], mensaje: resolucion.mensaje, rastreador };
    }
}

export async function actualizarEstadoPedidoRuta(
    idPedido,
    nuevoEstado,
    estadoActualPedido = null,
    rolUsuario = ROLES_SISTEMA.MESERO,
    callbacks = {}
) {
    const cambioEstado = {
        id_pedido: idPedido,
        estado_anterior: estadoActualPedido,
        estado: nuevoEstado,
    };
    const rastreador = crearRastreadorVal('cambioEstado', 'PatchEstado', cambioEstado, '/panel/pedidos');

    try {
        const acceso = validarAccesoBloque('/panel/pedidos', rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        if (!ESTADOS_PEDIDO.includes(nuevoEstado)) {
            throw { tipo: 'ESTADO_INVALIDO', mensaje: ERRORES_AREA.pedidos.ESTADO_INVALIDO };
        }

        if (estadoActualPedido && TRANSICIONES_PEDIDO[estadoActualPedido]) {
            const permitidas = TRANSICIONES_PEDIDO[estadoActualPedido];
            if (!permitidas.includes(nuevoEstado) && estadoActualPedido !== nuevoEstado) {
                throw { tipo: 'ESTADO_INVALIDO', mensaje: ERRORES_AREA.pedidos.ESTADO_INVALIDO };
            }
        }

        rastreador.registrarPaso('PATCH_ESTADO', `Actualizando pedido #${idPedido} -> "${nuevoEstado}"`);
        const respuesta = await conectarEndpoint(
            `/api/pedidos/admin/${cambioEstado.id_pedido}/estado`,
            'PATCH',
            { estado: cambioEstado.estado }
        );

        switch (respuesta.status) {
            case 200:
                rastreador.registrarPaso('ESTADO_ACTUALIZADO', `Pedido #${idPedido} actualizado a "${nuevoEstado}"`, respuesta);
                callbacks.onExito?.(respuesta);
                return { ok: true, respuesta, rastreador };
            default:
                throw { tipo: 'ESTADO' };
        }
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'pedidos',
            ruta: '/panel/pedidos',
            rolUsuario,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, mensaje: resolucion.mensaje, rastreador };
    }
}

// 8.7 RUTA /panel/menu -> val gestionPlatillo: OperacionMenuPlatillo
export async function ejecutarOperacionMenuRuta(
    platillo,
    accion,
    datosActualizacion = {},
    rolUsuario = ROLES_SISTEMA.CHEF,
    callbacks = {}
) {
    const operacionPlatillo = { platillo, accion, datos: datosActualizacion };
    const rastreador = crearRastreadorVal('operacionPlatillo', 'OperacionMenuPlatillo', operacionPlatillo, '/panel/menu');

    try {
        const acceso = validarAccesoBloque('/panel/menu', rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        const validacion = validarAccionPlatillo(platillo, accion, rolUsuario, '/panel/menu');
        if (!validacion.ok) {
            throw { tipo: validacion.tipo, mensaje: validacion.mensaje, platillo };
        }

        const id = platillo?.id_platillo ?? platillo?.id ?? null;
        let respuesta = null;

        switch (accion) {
            case 'crear_platillo':
                rastreador.registrarPaso('POST_PLATILLO', 'Creando platillo en /api/platillos/');
                respuesta = await conectarEndpoint('/api/platillos/', 'POST', datosActualizacion);
                break;

            case 'marcar_agotado':
            case 'marcar_disponible':
            case 'destacar':
            case 'ocultar_platillo':
            case 'editar_menu':
                if (!id) throw { tipo: 'PLATILLO_NO_DISP', mensaje: ERRORES_AREA.menu.PLATILLO_NO_DISP, platillo };
                rastreador.registrarPaso('PATCH_PLATILLO', `Actualizando platillo #${id} (${accion})`);
                respuesta = await conectarEndpoint(`/api/platillos/${id}`, 'PATCH', datosActualizacion);
                break;

            case 'eliminar_platillo':
                if (!id) throw { tipo: 'PLATILLO_NO_DISP', mensaje: ERRORES_AREA.menu.PLATILLO_NO_DISP, platillo };
                rastreador.registrarPaso('DELETE_PLATILLO', `Eliminando platillo #${id}`);
                respuesta = await conectarEndpoint(`/api/platillos/${id}`, 'DELETE');
                break;

            default:
                throw { tipo: 'ACCION_NO_PERMITIDA', mensaje: ERRORES_AREA.menu.ACCION_NO_PERMITIDA };
        }

        rastreador.registrarPaso('OPERACION_MENU_OK', `Acción ${accion} completada`, respuesta);
        callbacks.onExito?.(respuesta);
        return { ok: true, respuesta, rastreador };
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'menu',
            ruta: '/panel/menu',
            rolUsuario,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, mensaje: resolucion.mensaje, rastreador };
    }
}

// 8.8 RUTA /reservaciones -> val reservacion: DatosReservacion
export async function crearReservacionRuta(
    reservacion,
    rolUsuario = ROLES_SISTEMA.CLIENTE,
    callbacks = {}
) {
    const rastreador = crearRastreadorVal('reservacion', 'DatosReservacion', reservacion, '/reservaciones');

    try {
        const acceso = validarAccesoBloque('/reservaciones', rolUsuario);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        const comensales = Number(reservacion?.comensales || 0);
        const fechaHora = String(reservacion?.fecha_hora || '').trim();

        switch (true) {
            case !fechaHora || Number.isNaN(new Date(fechaHora).getTime()):
                throw { tipo: 'FECHA_INVALIDA', mensaje: ERRORES_AREA.reservaciones.FECHA_INVALIDA };
            case !Number.isInteger(comensales) || comensales < 1 || comensales > 30:
                throw { tipo: 'COMENSALES_INVALIDOS', mensaje: ERRORES_AREA.reservaciones.COMENSALES_INVALIDOS };
        }

        const payload = {
            nombre: String(reservacion?.nombre || '').trim(),
            correo: String(reservacion?.correo || '').trim(),
            telefono: String(reservacion?.telefono || '').trim(),
            fecha_hora: fechaHora,
            comensales,
            notas: reservacion?.notas ?? null,
        };
        rastreador.registrarPaso('ENVIANDO_RESERVACION', 'Enviando POST /api/reservaciones', payload);

        const respuesta = await conectarEndpoint('/api/reservaciones', 'POST', payload);
        rastreador.registrarPaso('RESERVACION_CONFIRMADA', 'Reservación registrada', respuesta);
        callbacks.onExito?.(respuesta);
        return { ok: true, respuesta, rastreador };
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'reservaciones',
            ruta: '/reservaciones',
            rolUsuario,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, mensaje: resolucion.mensaje, rastreador };
    }
}

// 8.9 RUTA /panel/cuentas -> val gestionCuenta: CambioRolCuenta
export async function actualizarRolCuentaRuta(
    idUsuario,
    nuevoRol,
    rolActualSesion = ROLES_SISTEMA.ADMINISTRADOR,
    idUsuarioSesion = null,
    callbacks = {}
) {
    const gestionCuenta = { id_usuario: idUsuario, rol: nuevoRol };
    const rastreador = crearRastreadorVal('gestionCuenta', 'CambioRolCuenta', gestionCuenta, '/panel/cuentas');

    try {
        const acceso = validarAccesoBloque('/panel/cuentas', rolActualSesion);
        if (!acceso.permitido) {
            throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
        }

        const rolNormalizado = String(nuevoRol || '').toLowerCase();
        if (!ROLES_VALIDOS.includes(rolNormalizado) || rolNormalizado === ROLES_SISTEMA.INVITADO) {
            throw { tipo: 'ROL_INVALIDO', mensaje: ERRORES_AREA.cuentas.ROL_INVALIDO };
        }

        if (idUsuarioSesion && String(idUsuario) === String(idUsuarioSesion) && rolNormalizado !== ROLES_SISTEMA.ADMINISTRADOR) {
            throw { tipo: 'AUTO_BLOQUEO', mensaje: ERRORES_AREA.cuentas.AUTO_BLOQUEO };
        }

        rastreador.registrarPaso('PATCH_ROL_CUENTA', `Actualizando usuario #${idUsuario} -> rol ${rolNormalizado}`);
        const respuesta = await conectarEndpoint(`/api/admin/usuarios/${idUsuario}/rol`, 'PATCH', {
            rol: rolNormalizado,
        });

        rastreador.registrarPaso('ROL_ACTUALIZADO', `Rol ${rolNormalizado} guardado en BD`, respuesta);
        callbacks.onExito?.(respuesta);
        return { ok: true, respuesta, rastreador };
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'cuentas',
            ruta: '/panel/cuentas',
            rolUsuario: rolActualSesion,
            error,
            rastreador,
            acciones: {
                redirigir: (url) => { window.location.href = url; },
                ...callbacks.acciones,
            },
        });
        callbacks.onAlerta?.(resolucion.mensaje, resolucion.nivel);
        return { ok: false, mensaje: resolucion.mensaje, rastreador };
    }
}


// 9. SUPERVISOR WEBSOCKET DE COCINA CON RECONEXIÓN Y RESPALDO (TRY / CATCH)

export function crearSupervisorCocinaWs({
    urlWs = '/api/pedidos/ws/cocina',
    rolUsuario = ROLES_SISTEMA.MESERO,
    onMensaje = null,
    onEstadoConexion = null,
    onAlerta = null,
    intervaloFallbackMs = 10000,
    reintentoMs = 3000,
} = {}) {
    const rastreadorWs = crearRastreadorVal('socketCocina', 'EstadoWebSocket', {
        url: urlWs,
        conectado: false,
        intentos: 0,
    }, '/panel/pedidos');

    let ws = null;
    let timerReconexion = null;
    let timerFallback = null;
    let detenido = false;

    const limpiarTimers = () => {
        if (timerReconexion) {
            clearTimeout(timerReconexion);
            timerReconexion = null;
        }
        if (timerFallback) {
            clearInterval(timerFallback);
            timerFallback = null;
        }
    };

    const activarFallback = () => {
        if (detenido || timerFallback) return;
        rastreadorWs.registrarPaso('FALLBACK_ACTIVO', `Polling cada ${intervaloFallbackMs}ms`);
        onEstadoConexion?.('fallback');
        timerFallback = setInterval(async () => {
            try {
                await onMensaje?.({ origen: 'fallback' });
            } catch (err) {
                resolverSituacionEnCatch({
                    area: 'pedidos',
                    ruta: '/panel/pedidos',
                    rolUsuario,
                    error: { ...err, tipo: 'SOCKET' },
                    rastreador: rastreadorWs,
                });
            }
        }, intervaloFallbackMs);
    };

    const conectar = () => {
        if (detenido) return;
        limpiarTimers();

        try {
            const acceso = validarAccesoBloque('/panel/pedidos', rolUsuario);
            if (!acceso.permitido) {
                throw { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo };
            }

            if (typeof WebSocket === 'undefined') {
                throw { tipo: 'SOCKET', mensaje: ERRORES_AREA.pedidos.SOCKET_FALLBACK };
            }

            const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const destinoWs = urlWs.startsWith('ws') ? urlWs : `${proto}//${window.location.host}${urlWs}`;

            rastreadorWs.data.valor.intentos += 1;
            rastreadorWs.registrarPaso('CONECTANDO_WS', `Intento #${rastreadorWs.data.valor.intentos} -> ${destinoWs}`);
            onEstadoConexion?.('conectando');

            ws = new WebSocket(destinoWs);

            ws.onopen = () => {
                if (timerFallback) {
                    clearInterval(timerFallback);
                    timerFallback = null;
                }
                rastreadorWs.registrarPaso('WS_CONECTADO', 'Canal en tiempo real activo', {
                    url: destinoWs,
                    conectado: true,
                    intentos: rastreadorWs.data.valor.intentos,
                });
                onEstadoConexion?.('en_vivo');
            };

            ws.onmessage = async (evento) => {
                try {
                    let payload = evento.data;
                    try {
                        payload = JSON.parse(evento.data);
                    } catch {
                        // Mensaje de texto plano válido
                    }
                    rastreadorWs.registrarPaso('WS_MENSAJE', 'Evento recibido desde cocina', payload);
                    await onMensaje?.({ origen: 'ws', payload });
                } catch (err) {
                    const resolucion = resolverSituacionEnCatch({
                        area: 'pedidos',
                        ruta: '/panel/pedidos',
                        rolUsuario,
                        error: err,
                        rastreador: rastreadorWs,
                    });
                    onAlerta?.(resolucion.mensaje, resolucion.nivel);
                }
            };

            ws.onclose = () => {
                if (detenido) return;
                rastreadorWs.registrarPaso('WS_CERRADO', `Reintentando en ${reintentoMs}ms`, {
                    url: destinoWs,
                    conectado: false,
                    intentos: rastreadorWs.data.valor.intentos,
                });
                onEstadoConexion?.('reconectando');
                timerReconexion = setTimeout(() => conectar(), reintentoMs);
            };

            ws.onerror = () => {
                try {
                    ws?.close();
                } catch {
                    // Ignorado
                }
            };
        } catch (error) {
            const resolucion = resolverSituacionEnCatch({
                area: 'pedidos',
                ruta: '/panel/pedidos',
                rolUsuario,
                error: { ...error, tipo: error?.tipo || 'SOCKET' },
                rastreador: rastreadorWs,
                acciones: {
                    activarReconexionWs: () => {
                        activarFallback();
                        if (!detenido) {
                            timerReconexion = setTimeout(() => conectar(), reintentoMs * 2);
                        }
                    },
                },
            });
            onAlerta?.(resolucion.mensaje, resolucion.nivel);
        }
    };

    const detener = () => {
        detenido = true;
        limpiarTimers();
        try {
            ws?.close();
        } catch {
            // Ignorado
        }
        rastreadorWs.registrarPaso('WS_DETENIDO', 'Supervisor detenido manualmente');
    };

    return {
        conectar,
        detener,
        rastreador: rastreadorWs,
    };
}


// 10. DIAGNÓSTICO DE TRAZAS Y ARRANQUE AUTOMÁTICO POR RUTA / DOM

export function obtenerDiagnosticoVals() {
    return REGISTRO_GLOBAL_VALS.map((v) => ({
        nombre: v.nombre,
        tipo: v.tipo,
        ruta: v.ruta,
        estado: v.estado,
        ultimoError: v.ultimoError,
        pasos: v.traza.length,
    }));
}

export function mostrarAlertaGlobal(mensaje, tipo = 'info') {
    const alerta = document.querySelector('alerta-notificacion');
    if (alerta && typeof alerta.mostrar === 'function') {
        alerta.mostrar(mensaje, tipo);
        return;
    }
    const passkeyMsg = document.getElementById('passkey-message');
    if (passkeyMsg) {
        passkeyMsg.textContent = mensaje;
        return;
    }
    console.info(`[${tipo}]`, mensaje);
}

export function iniciarSistemaRutas() {
    const rutaActual = window.location.pathname || '/';
    const rolActual = normalizarRol(document.body?.dataset?.rol || ROLES_SISTEMA.INVITADO);
    const rastreadorArranque = crearRastreadorVal('arranqueRuta', 'ContextoRuta', { ruta: rutaActual, rol: rolActual }, rutaActual);

    try {
        const acceso = validarAccesoBloque(rutaActual, rolActual);
        rastreadorArranque.registrarPaso('EVALUACION_BLOQUE', `Bloque ${acceso.bloque} | Permitido: ${acceso.permitido}`);

        if (!acceso.permitido) {
            const resolucion = resolverSituacionEnCatch({
                area: acceso.areaError || 'login',
                ruta: rutaActual,
                rolUsuario: rolActual,
                error: { tipo: 'PERMISO_USUARIO', mensaje: acceso.motivo },
                rastreador: rastreadorArranque,
                acciones: {
                    redirigir: (url) => { window.location.href = url; },
                },
            });
            mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
            return { ok: false, rastreador: rastreadorArranque };
        }

        switch (true) {
            case rutaActual.startsWith('/registro') || Boolean(document.getElementById('form-registro')):
                initRegistro(mostrarAlertaGlobal, rolActual);
                break;

            case rutaActual.startsWith('/login') || Boolean(document.getElementById('form-login') || document.getElementById('passkey-login')):
                initLogin(mostrarAlertaGlobal);
                break;

            case rutaActual.startsWith('/cuenta') || Boolean(document.getElementById('passkey-register')):
                initCuenta(mostrarAlertaGlobal, rolActual);
                break;

            case rutaActual.startsWith('/panel/pedidos') || Boolean(document.getElementById('lista-pedidos')):
                cargarPedidosPanelRuta(rolActual, { onAlerta: mostrarAlertaGlobal });
                break;

            case rutaActual.startsWith('/menu') || Boolean(document.getElementById('contenedor-platillos')):
                cargarPlatillosRuta('', [], rolActual, { onAlerta: mostrarAlertaGlobal }, rutaActual);
                break;

            default:
                break;
        }

        rastreadorArranque.registrarPaso('ARRANQUE_COMPLETADO', 'Controladores de ruta montados');
        return { ok: true, rastreador: rastreadorArranque };
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'menu',
            ruta: rutaActual,
            rolUsuario: rolActual,
            error,
            rastreador: rastreadorArranque,
        });
        mostrarAlertaGlobal(resolucion.mensaje, resolucion.nivel);
        return { ok: false, rastreador: rastreadorArranque };
    }
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciarSistemaRutas);
    } else {
        iniciarSistemaRutas();
    }
}
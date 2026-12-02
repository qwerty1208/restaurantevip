import {
    ROLES_SISTEMA,
    normalizarRol,
    inspeccionarEstadoPlatillo,
    filtrarPlatillosPorRolYRuta,
    cargarPlatillosRuta,
    ejecutarAccionPlatilloSegura,
    enviarPedidoRuta,
    cargarPedidosPanelRuta,
    actualizarEstadoPedidoRuta,
    crearSupervisorCocinaWs,
    initRegistro,
    initLogin,
    initCuenta,
    resolverSituacionEnCatch,
    crearRastreadorVal,
    mostrarAlertaGlobal,
} from './sistema-rutas-elite.js';

// ----------------------------------------------------------------------------
// 1. ADAPTADOR PARA <alerta-notificacion>
// ----------------------------------------------------------------------------
export function emitirAlertaComponente(mensaje, tipo = 'info', duracionMs = 4200) {
    const alerta = document.querySelector('alerta-notificacion');
    if (alerta) {
        if (typeof alerta.mostrar === 'function') {
            alerta.mostrar(mensaje, tipo, duracionMs);
            return;
        }
        alerta.setAttribute('mensaje', mensaje);
        alerta.setAttribute('tipo', tipo);
        alerta.setAttribute('visible', 'true');
        return;
    }
    mostrarAlertaGlobal(mensaje, tipo);
}

// ----------------------------------------------------------------------------
// 2. ADAPTADOR PARA <modal-producto> (POPOVER / DETALLE NUTRICIONAL)
// ----------------------------------------------------------------------------
export function abrirModalPlatilloSeguro(platillo, rolUsuario = ROLES_SISTEMA.INVITADO, ruta = '/menu') {
    const validacion = ejecutarAccionPlatilloSegura(
        platillo,
        'ver_nutricion',
        rolUsuario,
        ruta,
        { onAlerta: emitirAlertaComponente }
    );

    if (!validacion.ok) return false;

    const modal = document.querySelector('modal-producto');
    if (!modal) return false;

    if (typeof modal.abrir === 'function') {
        modal.abrir(platillo);
    } else if (typeof modal.setPlatillo === 'function') {
        modal.setPlatillo(platillo);
        modal.setAttribute('abierto', 'true');
    } else {
        modal.platillo = platillo;
        modal.setAttribute('abierto', 'true');
    }
    return true;
}

// ----------------------------------------------------------------------------
// 3. SINCRONIZACIÓN DE <tarjeta-platillo> CON PERMISOS Y ESTADO
// ----------------------------------------------------------------------------
export function sincronizarTarjetaPlatillo(tarjeta, platillo, rolUsuario = ROLES_SISTEMA.INVITADO, ruta = '/menu') {
    if (!tarjeta || !platillo) return tarjeta;

    const info = inspeccionarEstadoPlatillo(platillo);
    const permisoCarrito = ejecutarAccionPlatilloSegura(platillo, 'agregar_carrito', rolUsuario, ruta);

    tarjeta.platillo = platillo;
    tarjeta.dataset.idPlatillo = info.idPlatillo ?? '';
    tarjeta.dataset.estadoPlatillo = info.estado;
    tarjeta.dataset.esDemo = String(info.esDemo);

    tarjeta.toggleAttribute('agotado', info.agotado);
    tarjeta.toggleAttribute('destacado', info.destacado);
    tarjeta.toggleAttribute('oculto', info.oculto);
    tarjeta.toggleAttribute('demo', info.esDemo);
    tarjeta.toggleAttribute('bloqueado', !permisoCarrito.ok);

    if (typeof tarjeta.actualizarEstado === 'function') {
        tarjeta.actualizarEstado({
            ...info,
            puedeAgregar: permisoCarrito.ok,
            motivoBloqueo: permisoCarrito.mensaje,
        });
    }

    return tarjeta;
}

export function renderizarCatalogoEnTarjetas({
    contenedor,
    platillos = [],
    rolUsuario = ROLES_SISTEMA.INVITADO,
    ruta = '/menu',
    crearElementoTarjeta = null,
    onAgregarCarrito = null,
    onAccionStaff = null,
}) {
    const rastreador = crearRastreadorVal('renderTarjetas', 'ListaTarjetaPlatillo[]', platillos, ruta);
    if (!contenedor) return { total: 0, rastreador };

    try {
        const visibles = filtrarPlatillosPorRolYRuta(platillos, rolUsuario, ruta);
        contenedor.innerHTML = '';

        if (visibles.length === 0) {
            contenedor.innerHTML = '<p class="menu-vacio">No hay platillos disponibles para mostrar.</p>';
            rastreador.registrarPaso('DOM_VACIO', 'Sin tarjetas visibles en contenedor');
            return { total: 0, rastreador };
        }

        const fragmento = document.createDocumentFragment();

        for (const platillo of visibles) {
            const tarjeta = typeof crearElementoTarjeta === 'function'
                ? crearElementoTarjeta(platillo)
                : document.createElement('tarjeta-platillo');

            sincronizarTarjetaPlatillo(tarjeta, platillo, rolUsuario, ruta);

            tarjeta.addEventListener('agregar-platillo', (ev) => {
                const datos = ev.detail?.platillo || platillo;
                const check = ejecutarAccionPlatilloSegura(datos, 'agregar_carrito', rolUsuario, ruta, {
                    onAlerta: emitirAlertaComponente,
                    marcarTarjetaAgotada: () => sincronizarTarjetaPlatillo(tarjeta, { ...datos, agotado: true }, rolUsuario, ruta),
                });
                if (!check.ok) return;
                onAgregarCarrito?.(datos, check.info);
            });

            tarjeta.addEventListener('ver-detalle', (ev) => {
                const datos = ev.detail?.platillo || platillo;
                abrirModalPlatilloSeguro(datos, rolUsuario, ruta);
            });

            tarjeta.addEventListener('accion-staff', (ev) => {
                const accion = ev.detail?.accion || 'editar_menu';
                const datos = ev.detail?.platillo || platillo;
                const check = ejecutarAccionPlatilloSegura(datos, accion, rolUsuario, ruta, {
                    onAlerta: emitirAlertaComponente,
                    bloquearControlesStaff: () => sincronizarTarjetaPlatillo(tarjeta, datos, ROLES_SISTEMA.INVITADO, ruta),
                });
                if (!check.ok) return;
                onAccionStaff?.(accion, datos, check.info);
            });

            fragmento.appendChild(tarjeta);
        }

        contenedor.appendChild(fragmento);
        rastreador.registrarPaso('DOM_RENDERIZADO', `Montadas ${visibles.length} <tarjeta-platillo>`, visibles);
        return { total: visibles.length, rastreador };
    } catch (error) {
        const resolucion = resolverSituacionEnCatch({
            area: 'menu',
            ruta,
            rolUsuario,
            error,
            rastreador,
        });
        emitirAlertaComponente(resolucion.mensaje, resolucion.nivel);
        return { total: 0, rastreador };
    }
}

// ----------------------------------------------------------------------------
// 4. ENVOLTORIO PARA <boton-reutilizable> CON BLOQUEO DURANTE TRY / CATCH
// ----------------------------------------------------------------------------
export function vincularBotonAccion(selectorOrEl, handlerAsync, ruta = '/') {
    const boton = typeof selectorOrEl === 'string'
        ? document.querySelector(selectorOrEl)
        : selectorOrEl;
    if (!boton || typeof handlerAsync !== 'function') return null;

    const rastreador = crearRastreadorVal('estadoBoton', 'EstadoBotonReutilizable', { ocupado: false }, ruta);

    boton.addEventListener('click', async (evento) => {
        if (rastreador.data.valor.ocupado || boton.hasAttribute('cargando') || boton.disabled) {
            return;
        }

        rastreador.registrarPaso('BLOQUEO_BOTON', 'Ejecutando acción protegida', { ocupado: true });
        boton.setAttribute('cargando', 'true');
        boton.disabled = true;
        if (typeof boton.setCargando === 'function') boton.setCargando(true);

        try {
            await handlerAsync(evento, boton, rastreador);
        } catch (error) {
            const resolucion = resolverSituacionEnCatch({
                area: 'menu',
                ruta,
                error,
                rastreador,
            });
            emitirAlertaComponente(resolucion.mensaje, resolucion.nivel);
        } finally {
            rastreador.registrarPaso('LIBERACION_BOTON', 'Acción finalizada', { ocupado: false });
            boton.removeAttribute('cargando');
            boton.disabled = false;
            if (typeof boton.setCargando === 'function') boton.setCargando(false);
        }
    });

    return rastreador;
}

// ----------------------------------------------------------------------------
// 5. ORQUESTADOR PRINCIPAL CONECTADO A COMPONENTES Y RUTAS
// ----------------------------------------------------------------------------
export async function arrancarAplicacionConectada({
    catalogoDemo = [],
    crearElementoTarjeta = null,
    onAgregarCarrito = null,
    onAccionStaff = null,
    onPedidosCargados = null,
} = {}) {
    const rutaActual = window.location.pathname || '/';
    const rolActual = normalizarRol(document.body?.dataset?.rol || ROLES_SISTEMA.INVITADO);

    // Inicializa flujos de /registro, /login y /cuenta conectados a <alerta-notificacion>
    initRegistro(emitirAlertaComponente, rolActual);
    initLogin(emitirAlertaComponente);
    initCuenta(emitirAlertaComponente, rolActual);

    // Conecta #contenedor-platillos + <tarjeta-platillo> + <modal-producto>
    const contenedorPlatillos = document.getElementById('contenedor-platillos');
    if (contenedorPlatillos) {
        const resultadoMenu = await cargarPlatillosRuta('', catalogoDemo, rolActual, {
            onAlerta: emitirAlertaComponente,
            onRespaldo: (msg, lista) => {
                renderizarCatalogoEnTarjetas({
                    contenedor: contenedorPlatillos,
                    platillos: lista,
                    rolUsuario: rolActual,
                    ruta: rutaActual,
                    crearElementoTarjeta,
                    onAgregarCarrito,
                    onAccionStaff,
                });
                emitirAlertaComponente(msg, 'advertencia');
            },
        }, rutaActual);

        if (!resultadoMenu.modoDemo) {
            renderizarCatalogoEnTarjetas({
                contenedor: contenedorPlatillos,
                platillos: resultadoMenu.platillos,
                rolUsuario: rolActual,
                ruta: rutaActual,
                crearElementoTarjeta,
                onAgregarCarrito,
                onAccionStaff,
            });
        }
    }

    // Conecta #lista-pedidos + WebSocket de cocina con respaldo automático
    const listaPedidos = document.getElementById('lista-pedidos');
    if (listaPedidos) {
        const refrescarPedidos = async () => {
            const resPedidos = await cargarPedidosPanelRuta(rolActual, { onAlerta: emitirAlertaComponente });
            if (resPedidos.ok) {
                onPedidosCargados?.(resPedidos.ordenes, listaPedidos);
            }
            return resPedidos;
        };

        await refrescarPedidos();

        const supervisorWs = crearSupervisorCocinaWs({
            rolUsuario: rolActual,
            onAlerta: emitirAlertaComponente,
            onMensaje: async () => {
                await refrescarPedidos();
            },
        });
        supervisorWs.conectar();
    }

    return {
        rutaActual,
        rolActual,
        enviarPedidoRuta,
        actualizarEstadoPedidoRuta,
        vincularBotonAccion,
    };
}
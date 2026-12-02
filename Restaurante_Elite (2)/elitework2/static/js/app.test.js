import test from 'node:test';
import assert from 'node:assert/strict';

// Entorno mínimo simulado para evaluar app.js en Node desde la terminal de VS Code
function crearEntornoSimulado({ rol = 'invitado', ruta = '/menu', fetchHandler = null } = {}) {
    const store = new Map();
    const listeners = new Map();

    const body = {
        dataset: { rol },
        children: [],
        append(el) {
            this.children.push(el);
        },
        appendChild(el) {
            this.children.push(el);
            return el;
        },
    };

    const documentMock = {
        readyState: 'complete',
        body,
        getElementById() {
            return null;
        },
        querySelector() {
            return null;
        },
        createElement(tag) {
            const attrs = new Map();
            const elListeners = new Map();
            return {
                tagName: tag.toUpperCase(),
                dataset: {},
                children: [],
                style: {},
                hidden: false,
                textContent: '',
                innerHTML: '',
                parentElement: {
                    insertBefore(nuevo) {
                        this.lastInserted = nuevo;
                    },
                },
                setAttribute(k, v) {
                    attrs.set(k, String(v));
                },
                getAttribute(k) {
                    return attrs.get(k) ?? null;
                },
                toggleAttribute(k, force) {
                    if (force) attrs.set(k, '');
                    else attrs.delete(k);
                },
                addEventListener(ev, fn) {
                    elListeners.set(ev, fn);
                },
                append(...nodos) {
                    this.children.push(...nodos);
                },
                appendChild(n) {
                    this.children.push(n);
                    return n;
                },
                replaceChildren(...nodos) {
                    this.children = nodos;
                },
                querySelector(sel) {
                    if (sel === '.elite-cart-count') return { textContent: '0' };
                    if (sel === '.elite-cart-total') return { textContent: '$0.00' };
                    if (sel === '.elite-cart-items') return { replaceChildren() {}, append() {} };
                    if (sel === '.elite-cart-toast') return { textContent: '', classList: { add() {}, remove() {} } };
                    return { onclick: null, setAttribute() {} };
                },
                querySelectorAll() {
                    return [];
                },
            };
        },
        addEventListener(ev, fn) {
            listeners.set(ev, fn);
        },
    };

    globalThis.document = documentMock;
    globalThis.window = {
        location: { pathname: ruta, search: '', href: `http://localhost${ruta}` },
        addEventListener(ev, fn) {
            listeners.set(ev, fn);
        },
    };
    globalThis.location = globalThis.window.location;
    globalThis.localStorage = {
        getItem(k) {
            return store.has(k) ? store.get(k) : null;
        },
        setItem(k, v) {
            store.set(k, String(v));
        },
        removeItem(k) {
            store.delete(k);
        },
    };
    globalThis.fetch = fetchHandler || (async () => {
        throw new Error('Simulación: API no disponible');
    });
}

test('Permisos de bloque por rol y estado de platillos', async () => {
    crearEntornoSimulado({ rol: 'cliente', ruta: '/menu' });
    const app = await import(`../js/app.js?t=${Date.now()}_1`);

    assert.equal(app.validarAccesoBloque('/panel/cuentas', 'cliente').permitido, false);
    assert.equal(app.validarAccesoBloque('/panel/cuentas', 'administrador').permitido, true);

    const agotadoCliente = app.validarAccionPlatillo(
        { nombre_platillo: 'Carpaccio de res', agotado: true },
        'agregar_carrito',
        'cliente',
        '/menu'
    );
    assert.equal(agotadoCliente.ok, false);
    assert.equal(agotadoCliente.tipo, 'PLATILLO_AGOTADO');

    const editarChef = app.validarAccionPlatillo(
        { id_platillo: 3, disponible: true },
        'editar_menu',
        'chef',
        '/panel/menu'
    );
    assert.equal(editarChef.ok, true);
});

test('Resolución automática en catch por área (registro 409 y login 401)', async () => {
    crearEntornoSimulado({ rol: 'invitado', ruta: '/login' });
    const app = await import(`../js/app.js?t=${Date.now()}_2`);

    const rastreador = app.crearRastreadorVal('registro', 'DatosRegistro', null, '/registro');
    const resRegistro = app.resolverSituacionEnCatch({
        area: 'registro',
        ruta: '/registro',
        error: { status: 409 },
        rastreador,
    });
    assert.equal(resRegistro.mensaje, app.ERRORES_AREA.registro.CORREO_DUPLICADO);
    assert.equal(rastreador.data.estado, 'ERROR_CAPTURADO');

    const resLogin = app.resolverSituacionEnCatch({
        area: 'login',
        error: { status: 401 },
    });
    assert.equal(resLogin.mensaje, app.ERRORES_AREA.login.CREDENCIALES);
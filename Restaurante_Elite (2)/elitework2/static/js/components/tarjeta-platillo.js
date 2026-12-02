import { ComponenteBase } from '../core/componente-base.js';

/** Emoji y degradado de fondo por categoría (se usan cuando el platillo no tiene foto). */
const ESTILO_CATEGORIA = {
    'Especialidades': { icono: '⭐', fondo: 'linear-gradient(135deg, #f6ecc8, #e3c768)' },
    'Entradas': { icono: '🥗', fondo: 'linear-gradient(135deg, #e3f1d6, #a8cf8a)' },
    'Platos fuertes': { icono: '🥩', fondo: 'linear-gradient(135deg, #f3dcd0, #cf8a6b)' },
    'Mariscos': { icono: '🦐', fondo: 'linear-gradient(135deg, #d9ecf5, #7fb6d3)' },
    'Pastas': { icono: '🍝', fondo: 'linear-gradient(135deg, #f8e8c8, #e3b567)' },
    'Postres': { icono: '🍰', fondo: 'linear-gradient(135deg, #f6dbe6, #d98aab)' },
    'Bebidas': { icono: '🍹', fondo: 'linear-gradient(135deg, #e6dcf3, #a98ccf)' },
};
const ESTILO_POR_DEFECTO = { icono: '🍽️', fondo: 'linear-gradient(135deg, #ebe6da, #cfc6b0)' };

/**
 * Web Component que representa la tarjeta de un platillo del menú.
 * Hereda métodos y Shadow DOM de ComponenteBase.
 * @extends ComponenteBase
 */
export class TarjetaPlatillo extends ComponenteBase {
    constructor() {
        super();
        this.datosPlatillo = null;
    }

    /**
     * Setea los datos del platillo y desencadena la renderización heredada.
     * @param {Object} platillo
     */
    configurarDatos(platillo) {
        this.datosPlatillo = platillo;
        this.inicializarComponente();
    }

    inicializarComponente() {
        if (!this.datosPlatillo) return;

        const escapar = ComponenteBase.escapar;
        const { nombre_platillo, descripcion, precio, imagen_url, categoria, calorias, destacado } = this.datosPlatillo;
        const estilo = ESTILO_CATEGORIA[categoria] || ESTILO_POR_DEFECTO;
        const importe = Number(precio).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

        const medio = imagen_url
            ? `<img class="tarjeta__imagen" src="${escapar(imagen_url)}" alt="${escapar(nombre_platillo)}" loading="lazy">`
            : `<div class="tarjeta__imagen tarjeta__imagen--vacia" style="background: ${estilo.fondo}">${estilo.icono}</div>`;

        const html = `
            <article class="tarjeta">
                <div class="tarjeta__medio">
                    ${medio}
                    ${categoria ? `<span class="tarjeta__categoria">${escapar(categoria)}</span>` : ''}
                    ${destacado ? '<span class="tarjeta__destacado">★ Destacado</span>' : ''}
                </div>
                <div class="tarjeta__contenido">
                    <h3 class="tarjeta__nombre">${escapar(nombre_platillo)}</h3>
                    <p class="tarjeta__descripcion">${escapar(descripcion || '')}</p>
                    <div class="tarjeta__pie">
                        <span class="tarjeta__precio">${escapar(importe)}</span>
                        ${calorias ? `<span class="tarjeta__kcal">${escapar(calorias)} kcal</span>` : ''}
                    </div>
                    <button class="tarjeta__agregar" type="button">Agregar al carrito <span>＋</span></button>
                </div>
            </article>
        `;

        const css = `
            :host { display:block; height:100%; min-height:420px; }
            .tarjeta { height:100%;display:flex;flex-direction:column;background:#fffdf9;border-radius:22px;overflow:hidden;border:1px solid #e9dfce;box-shadow:0 10px 28px rgba(30,24,15,.06);transition:transform .35s ease,box-shadow .35s ease;cursor:pointer; }
            .tarjeta:hover { transform:translateY(-8px);box-shadow:0 26px 56px rgba(30,24,15,.16); }
            .tarjeta__medio { position:relative;overflow:hidden; }
            .tarjeta__imagen { display:block;width:100%;height:270px;object-fit:cover;transition:transform .65s cubic-bezier(.2,.7,.2,1); }
            .tarjeta:hover .tarjeta__imagen { transform:scale(1.075); }
            .tarjeta__imagen--vacia { display:flex;align-items:center;justify-content:center;font-size:4rem; }
            .tarjeta__categoria,.tarjeta__destacado { position:absolute;top:1rem;font-size:.7rem;font-weight:800;padding:.55rem .85rem;border-radius:999px;letter-spacing:.07em;text-transform:uppercase; }
            .tarjeta__categoria {left:1rem;background:rgba(20,18,15,.78);color:#fff;backdrop-filter:blur(8px)}
            .tarjeta__destacado {right:1rem;background:#d7b779;color:#191611; }
            .tarjeta__contenido { padding:1.35rem 1.5rem 1.5rem;display:flex;flex-direction:column;flex:1; }
            .tarjeta__nombre {font-family:Georgia,'Times New Roman',serif;font-size:1.45rem;margin:0;color:#211d18;line-height:1.2;letter-spacing:-.02em}
            .tarjeta__descripcion {color:#776e63;font-size:.95rem;line-height:1.65;margin:.65rem 0 1.2rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:1}
            .tarjeta__pie {display:flex;justify-content:space-between;align-items:center;border-top:1px solid #eee5d8;padding-top:1rem;gap:.8rem}
            .tarjeta__precio {font-size:1.25rem;color:#946e32;font-weight:800; }
            .tarjeta__kcal {font-size:.75rem;color:#766e63;background:#f4efe7;padding:.35rem .7rem;border-radius:999px; }
            .tarjeta__agregar {margin-top:1rem;width:100%;border:1px solid #9b7843;border-radius:12px;padding:.85rem 1rem;background:linear-gradient(135deg,#b8955b,#dfc28c);color:#21180c;font-weight:800;cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:transform .2s,box-shadow .2s}.tarjeta__agregar:hover{transform:translateY(-2px);box-shadow:0 8px 18px #9b784433}.tarjeta__agregar span{font-size:1.2rem}
        `;

        // Llama al método heredado de ComponenteBase
        this.renderizar(html, css);
        const img = this.shadowRoot.querySelector('.tarjeta__imagen:not(.tarjeta__imagen--vacia)');
        if (img) img.addEventListener('error', () => {
            const respaldo = document.createElement('div');
            respaldo.className = 'tarjeta__imagen tarjeta__imagen--respaldo';
            respaldo.innerHTML = `${estilo.icono}<small>Imagen no disponible</small>`;
            img.replaceWith(respaldo);
        }, { once: true });
        this._registrarEventos();
        const btnAgregar = this.shadowRoot.querySelector('.tarjeta__agregar');
        btnAgregar?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.dispatchEvent(new CustomEvent('agregar-carrito', {detail: this.datosPlatillo, bubbles:true, composed:true}));
        });
    }

    _registrarEventos() {
        const tarjeta = this.shadowRoot.querySelector('.tarjeta');
        if (!tarjeta) return;

        tarjeta.addEventListener('mousemove', (evento) => {
            this.dispatchEvent(new CustomEvent('ver-nutricion', {
                detail: { datos: this.datosPlatillo, x: evento.clientX, y: evento.clientY },
                bubbles: true,
                composed: true
            }));
        });

        tarjeta.addEventListener('mouseleave', () => {
            this.dispatchEvent(new CustomEvent('ocultar-nutricion', {
                bubbles: true,
                composed: true
            }));
        });
    }
}

customElements.define('tarjeta-platillo', TarjetaPlatillo);

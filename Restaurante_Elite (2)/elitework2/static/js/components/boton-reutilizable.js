import { ComponenteBase } from '../core/componente-base.js';

/**
 * Botón reutilizable. Atributos:
 *  - texto:     etiqueta del botón.
 *  - tipo:      primario | secundario | exito | peligro.
 *  - tamano:    "chico" para botones de tabla.
 *  - bloque:    (sin valor) ocupa todo el ancho.
 *  - enlace:    si existe, se dibuja un <a href> en lugar de un <button>.
 *  - confirmar: texto de confirmación previo al envío (ej. "¿Cancelar la reservación?").
 *
 * Es "form-associated": dentro de un <form> envía el formulario al hacer clic
 * (un <button> dentro de un Shadow DOM no lo haría por sí solo).
 * @extends ComponenteBase
 */
export class BotonReutilizable extends ComponenteBase {
    static formAssociated = true;

    constructor() {
        super();
        this._internals = this.attachInternals();
    }

    inicializarComponente() {
        const escapar = ComponenteBase.escapar;
        const texto = escapar(this.getAttribute('texto') || 'Aceptar');
        const tipo = escapar(this.getAttribute('tipo') || 'primario');
        const enlace = this.getAttribute('enlace');
        const clases = `boton boton--${tipo}${this.getAttribute('tamano') === 'chico' ? ' boton--chico' : ''}`;

        const html = enlace
            ? `<a href="${escapar(enlace)}" class="${clases}">${texto}</a>`
            : `<button type="button" class="${clases}">${texto}</button>`;

        const css = `
            :host { display: inline-block; }
            :host([bloque]) { display: block; }
            .boton {
                display: inline-block; width: 100%; padding: 0.75rem 1.6rem; border: 1px solid transparent;
                border-radius: 50px; font: inherit; font-weight: 700; text-align: center; text-decoration: none;
                cursor: pointer; box-sizing: border-box; transition: all 0.3s ease;
            }
            :host(:not([bloque])) .boton { width: auto; }
            .boton:hover { transform: translateY(-2px); }
            .boton--primario { background-color: #171717; color: #fff; }
            .boton--primario:hover { background-color: var(--color-primario, #d4af37); color: #171717; }
            .boton--secundario { background-color: transparent; color: #171717; border-color: #171717; }
            .boton--secundario:hover { background-color: #171717; color: #fff; }
            .boton--exito { background-color: #059669; color: #fff; }
            .boton--peligro { background-color: #dc2626; color: #fff; }
            .boton--exito:hover, .boton--peligro:hover { filter: brightness(0.88); }
            .boton--chico { padding: 0.4rem 0.9rem; font-size: 0.8rem; }
        `;
        this.renderizar(html, css);

        this._permitirEnvioConEnter();
        this.shadowRoot.querySelector('button')?.addEventListener('click', () => {
            const confirmar = this.getAttribute('confirmar');
            if (confirmar && !window.confirm(confirmar)) return;
            this._internals.form?.requestSubmit();
        });
    }

    /**
     * Un botón dentro de Shadow DOM no cuenta como botón de envío nativo, así que la tecla Enter
     * no enviaría formularios con varios campos. Se añade un botón de envío nativo fuera de pantalla.
     */
    _permitirEnvioConEnter() {
        const formulario = this._internals.form;
        if (!formulario || this.hasAttribute('enlace') || formulario.querySelector('[data-envio-enter]')) return;
        const boton = document.createElement('button');
        boton.type = 'submit';
        boton.tabIndex = -1;
        boton.setAttribute('aria-hidden', 'true');
        boton.dataset.envioEnter = '';
        boton.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
        formulario.appendChild(boton);
    }
}

customElements.define('boton-reutilizable', BotonReutilizable);

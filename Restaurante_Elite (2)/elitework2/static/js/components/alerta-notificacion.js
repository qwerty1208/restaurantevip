import { ComponenteBase } from '../core/componente-base.js';

/**
 * Mensaje de aviso. Atributos: mensaje, tipo ("exito" | "error").
 * @extends ComponenteBase
 */
export class AlertaNotificacion extends ComponenteBase {
    inicializarComponente() {
        const mensaje = ComponenteBase.escapar(this.getAttribute('mensaje') || 'Operación exitosa');
        const tipo = this.getAttribute('tipo') === 'error' ? 'error' : 'exito';

        const css = `
            .alerta { padding: 1rem; border-radius: 6px; font-weight: 500; margin-bottom: 1rem; border: 1px solid; }
            .alerta--exito { background-color: #d1fae5; color: #065f46; border-color: #a7f3d0; }
            .alerta--error { background-color: #fee2e2; color: #991b1b; border-color: #fca5a5; }
        `;
        this.renderizar(`<div class="alerta alerta--${tipo}" role="alert">${mensaje}</div>`, css);
    }
}

customElements.define('alerta-notificacion', AlertaNotificacion);

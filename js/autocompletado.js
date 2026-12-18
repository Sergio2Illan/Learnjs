// Autocompletado accesible para un <textarea>: lista de sugerencias que se maneja con teclado.

import { crear, anunciar } from './dom.js';

const LONGITUD_MINIMA = 2;
const MAXIMO_SUGERENCIAS = 12;
const SEPARACION_CURSOR_PX = 4;
const MARGEN_LATERAL_PX = 8;
// Palabra antes del cursor: identificadores, puntos (Object.entries) y guiones (aria-expanded).
const PATRON_PALABRA = /[\w$.-]+$/;
// Estilos que el «espejo» copia del textarea para medir dónde está el cursor.
const PROPIEDADES_ESPEJO = [
  'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'borderTopWidth', 'borderLeftWidth', 'boxSizing',
];

/** Coordenadas del cursor dentro del textarea, midiendo un div que imita su contenido. */
function medirCursor(area) {
  const estilo = getComputedStyle(area);
  const espejo = crear('div');
  PROPIEDADES_ESPEJO.forEach((propiedad) => {
    espejo.style[propiedad] = estilo[propiedad];
  });
  Object.assign(espejo.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre', top: '0', left: '0' });
  espejo.textContent = area.value.slice(0, area.selectionStart);
  const marca = crear('span', { texto: '​' });
  espejo.append(marca);
  document.body.append(espejo);

  const posicion = {
    arriba: marca.offsetTop - area.scrollTop,
    izquierda: marca.offsetLeft - area.scrollLeft,
    alto: marca.offsetHeight,
  };
  espejo.remove();
  return posicion;
}

/**
 * Busca sugerencias para la palabra escrita.
 * Devuelve cada sugerencia con cuántos caracteres hay que sustituir antes del cursor.
 */
function buscarCoincidencias(palabra, sugerencias, forzado) {
  const completa = palabra.toLowerCase();
  const segmento = completa.slice(completa.lastIndexOf('.') + 1);

  return sugerencias
    .map((sugerencia) => {
      const texto = sugerencia.texto.toLowerCase();
      // «Object.en» → «Object.entries»: se sustituye todo lo escrito.
      if (completa.includes('.') && texto.startsWith(completa) && texto !== completa) {
        return { ...sugerencia, sustituir: palabra.length };
      }
      // «boton.classList.tog» → «toggle»: se sustituye solo lo que va tras el último punto.
      // Tras un punto sin más letras solo se listan métodos si se pidió con Ctrl+Espacio.
      const segmentoValido = segmento.length > 0 || forzado;
      if (segmentoValido && !texto.includes('.') && texto.startsWith(segmento) && texto !== segmento) {
        return { ...sugerencia, sustituir: segmento.length };
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, MAXIMO_SUGERENCIAS);
}

/**
 * Activa el autocompletado.
 * Registra su keydown antes que el editor, así puede quedarse con las flechas, Enter, Tab y Escape.
 */
export function activarAutocompletado({ area, lista, sugerencias, signal }) {
  let coincidencias = [];
  let indiceActivo = 0;

  const estaAbierto = () => !lista.hidden;

  function cerrar() {
    if (!estaAbierto()) return;
    lista.hidden = true;
    lista.replaceChildren();
    area.removeAttribute('aria-activedescendant');
  }

  function idOpcion(indice) {
    return `${lista.id}-opcion-${indice}`;
  }

  function pintar() {
    lista.replaceChildren(
      ...coincidencias.map((sugerencia, indice) =>
        crear('li', {
          id: idOpcion(indice),
          role: 'option',
          clase: 'autocompletado__opcion',
          'aria-selected': String(indice === indiceActivo),
          'data-indice': indice,
        }, [
          crear('span', { texto: sugerencia.texto }),
          crear('span', { clase: 'autocompletado__detalle', texto: sugerencia.detalle }),
        ]),
      ),
    );
    area.setAttribute('aria-activedescendant', idOpcion(indiceActivo));
    lista.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  function colocar() {
    const cursor = medirCursor(area);
    lista.style.top = `${area.offsetTop + cursor.arriba + cursor.alto + SEPARACION_CURSOR_PX}px`;
    const maximoIzquierda = lista.offsetParent.clientWidth - lista.offsetWidth - MARGEN_LATERAL_PX;
    lista.style.left = `${Math.max(MARGEN_LATERAL_PX, Math.min(area.offsetLeft + cursor.izquierda, maximoIzquierda))}px`;
  }

  function abrir({ forzado = false } = {}) {
    const antes = area.value.slice(0, area.selectionStart);
    const palabra = antes.match(PATRON_PALABRA)?.[0] ?? '';
    const segmento = palabra.slice(palabra.lastIndexOf('.') + 1);

    if (!forzado && segmento.length < LONGITUD_MINIMA && !palabra.includes('.')) {
      cerrar();
      return;
    }

    coincidencias = palabra
      ? buscarCoincidencias(palabra, sugerencias, forzado)
      : sugerencias.map((sugerencia) => ({ ...sugerencia, sustituir: 0 }));
    if (coincidencias.length === 0) {
      cerrar();
      if (forzado) anunciar('No hay sugerencias para lo que has escrito.');
      return;
    }

    const estabaCerrado = !estaAbierto();
    indiceActivo = 0;
    lista.hidden = false;
    pintar();
    colocar();
    // Solo se anuncia al abrir, para no repetir el aviso en cada tecla.
    if (estabaCerrado) anunciar(`${coincidencias.length} sugerencias. Flechas para elegir, Enter para aceptar.`);
  }

  function mover(paso) {
    indiceActivo = (indiceActivo + paso + coincidencias.length) % coincidencias.length;
    pintar();
  }

  function aceptar() {
    const elegida = coincidencias[indiceActivo];
    if (!elegida) return;
    const fin = area.selectionStart;
    area.setRangeText(elegida.texto, fin - elegida.sustituir, fin, 'end');
    cerrar();
    // Evento sin inputType: el editor guarda y refresca, pero no reabre las sugerencias.
    area.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Acciones del teclado con la lista abierta.
  const ACCIONES_TECLADO = {
    ArrowDown: () => mover(1),
    ArrowUp: () => mover(-1),
    Enter: aceptar,
    Tab: aceptar,
    Escape: cerrar,
  };

  area.addEventListener('keydown', (evento) => {
    const esCtrlEspacio = (evento.ctrlKey || evento.metaKey) && evento.code === 'Space';
    if (esCtrlEspacio) {
      evento.preventDefault();
      abrir({ forzado: true });
      return;
    }
    if (!estaAbierto()) return;

    const accion = ACCIONES_TECLADO[evento.key];
    if (!accion || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    // preventDefault avisa al editor de que esta tecla ya está gestionada.
    evento.preventDefault();
    accion();
  }, { signal });

  area.addEventListener('input', (evento) => {
    // Al escribir se abre; al borrar solo se refiltra si ya estaba abierta.
    const escribe = evento.inputType?.startsWith('insert');
    if (escribe || (estaAbierto() && evento.inputType)) abrir();
  }, { signal });

  area.addEventListener('blur', cerrar, { signal });
  area.addEventListener('click', cerrar, { signal });
  area.addEventListener('scroll', cerrar, { signal });

  // mousedown con preventDefault evita que el textarea pierda el foco al elegir con el ratón.
  lista.addEventListener('mousedown', (evento) => evento.preventDefault(), { signal });
  lista.addEventListener('click', (evento) => {
    const opcion = evento.target.closest('[data-indice]');
    if (!opcion) return;
    indiceActivo = Number(opcion.dataset.indice);
    aceptar();
  }, { signal });
}

// Editor de código ligero sobre un <textarea>: números de línea, sangría y autocompletado.

import { crear, anunciar } from './dom.js';
import { activarAutocompletado } from './autocompletado.js';

const SANGRIA = '  ';
const ABRE_BLOQUE = /[{[(]\s*$/;
const TECLAS_MODIFICADORAS = new Set(['Shift', 'Control', 'Alt', 'Meta']);
const CIERRA_BLOQUE = new Set(['}', ')', ']']);

export function crearEditor({ id, codigo, etiquetadoPor, descritoPor, sugerencias, alCambiar }) {
  const control = new AbortController();
  const { signal } = control;
  const idLista = `${id}-sugerencias`;

  const lineas = crear('div', { clase: 'editor__lineas', 'aria-hidden': 'true' });
  const area = crear('textarea', {
    id,
    clase: 'editor__area',
    spellcheck: 'false',
    autocapitalize: 'off',
    autocomplete: 'off',
    autocorrect: 'off',
    wrap: 'off',
    'aria-labelledby': etiquetadoPor,
    'aria-describedby': descritoPor,
    'aria-autocomplete': 'list',
    'aria-controls': idLista,
  });
  const lista = crear('ul', {
    id: idLista,
    role: 'listbox',
    clase: 'autocompletado',
    'aria-label': 'Sugerencias de código',
    hidden: true,
  });
  const elemento = crear('div', { clase: 'editor' }, [lineas, area, lista]);
  area.value = codigo;

  // Tras pulsar Escape, el siguiente Tab sale del editor en vez de sangrar (evita la trampa de foco).
  let listoParaSalir = false;

  // Se activa antes que el keydown del editor para tener prioridad sobre las teclas.
  activarAutocompletado({ area, lista, sugerencias, signal });

  function actualizarLineas() {
    const total = area.value.split('\n').length;
    lineas.textContent = Array.from({ length: total }, (_, indice) => indice + 1).join('\n');
    lineas.scrollTop = area.scrollTop;
  }

  function insertar(texto, inicio = area.selectionStart, fin = area.selectionEnd, modo = 'end') {
    area.setRangeText(texto, inicio, fin, modo);
    area.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function quitarSangria() {
    const inicioLinea = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1;
    const espacios = area.value.slice(inicioLinea).match(/^ {1,2}/);
    if (!espacios) return;
    insertar('', inicioLinea, inicioLinea + espacios[0].length, 'preserve');
  }

  // Al pulsar Enter se mantiene la sangría y se añade un nivel tras {, ( o [.
  function saltarLinea() {
    const antes = area.value.slice(0, area.selectionStart);
    const lineaActual = antes.slice(antes.lastIndexOf('\n') + 1);
    const sangriaActual = lineaActual.match(/^\s*/)[0];
    const extra = ABRE_BLOQUE.test(lineaActual) ? SANGRIA : '';
    insertar(`\n${sangriaActual}${extra}`);
  }

  // Al escribir }, ) o ] al principio de una línea sangrada, se quita un nivel de sangría.
  function cerrarBloque(evento) {
    const antes = area.value.slice(0, area.selectionStart);
    const lineaActual = antes.slice(antes.lastIndexOf('\n') + 1);
    if (!/^ {2,}$/.test(lineaActual)) return;
    evento.preventDefault();
    insertar(evento.key, area.selectionStart - SANGRIA.length, area.selectionEnd);
  }

  function gestionarTab(evento) {
    if (listoParaSalir) {
      listoParaSalir = false;
      return;
    }
    evento.preventDefault();
    if (evento.shiftKey) {
      quitarSangria();
      return;
    }
    insertar(SANGRIA);
  }

  area.addEventListener('keydown', (evento) => {
    // El autocompletado ya gestionó esta tecla.
    if (evento.defaultPrevented || TECLAS_MODIFICADORAS.has(evento.key)) return;

    if (evento.key === 'Escape') {
      listoParaSalir = true;
      anunciar('Pulsa Tab para salir del editor.');
      return;
    }
    if (evento.key === 'Tab' && !evento.ctrlKey && !evento.altKey && !evento.metaKey) {
      gestionarTab(evento);
      return;
    }
    listoParaSalir = false;

    const esEnterSimple = evento.key === 'Enter' && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey;
    if (esEnterSimple) {
      evento.preventDefault();
      saltarLinea();
      return;
    }
    if (CIERRA_BLOQUE.has(evento.key)) cerrarBloque(evento);
  }, { signal });

  area.addEventListener('input', () => {
    actualizarLineas();
    alCambiar?.(area.value);
  }, { signal });

  area.addEventListener('scroll', () => {
    lineas.scrollTop = area.scrollTop;
  }, { signal });

  actualizarLineas();

  return {
    elemento,
    obtenerCodigo: () => area.value,
    ponerCodigo(texto) {
      area.value = texto;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    },
    enfocar: () => area.focus(),
    destruir: () => control.abort(),
  };
}

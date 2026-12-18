// Diálogo de ayuda en línea: qué hacer ahora, atajos y chuleta del nivel.

import { crear, textoConCodigo, esCampoDeTexto } from './dom.js';

const PASOS_GENERALES = [
  'Elige un nivel en el mapa. Cada nivel se desbloquea al completar el anterior.',
  'Lee el enunciado y el HTML del ejercicio, y escribe tu código en el editor.',
  'La vista previa se actualiza sola mientras escribes; lo que pongas en `console.log` sale en la Consola.',
  'Pulsa «Comprobar» para pasar las pruebas: cada objetivo te dice si se cumple y, si no, por qué.',
  'Si te atascas, pide pistas: hay tres, de menos a más concretas. La solución está al final.',
  'Tu código y tu progreso se guardan solos en este navegador.',
];

const ATAJOS = [
  { teclas: ['Ctrl', 'Enter'], accion: 'Comprobar el ejercicio' },
  { teclas: ['Ctrl', 'Espacio'], accion: 'Ver sugerencias de código' },
  { teclas: ['↑', '↓'], separador: ' / ', accion: 'Moverse por las sugerencias' },
  { teclas: ['Enter'], accion: 'Aceptar la sugerencia (también Tab)' },
  { teclas: ['Esc'], accion: 'Cerrar las sugerencias' },
  { teclas: ['Tab'], accion: 'Sangrar 2 espacios dentro del editor (Mayús+Tab quita sangría)' },
  { teclas: ['Esc', 'Tab'], separador: ' y luego ', accion: 'Salir del editor con el teclado' },
  { teclas: ['?'], accion: 'Abrir esta ayuda (fuera del editor)' },
];

function crearSeccion(titulo, contenido) {
  return crear('section', {}, [crear('h3', { texto: titulo }), ...contenido]);
}

function crearListaTextos(textos) {
  return crear('ul', {}, textos.map((texto) => crear('li', {}, textoConCodigo(texto))));
}

function crearAtajos() {
  const filas = ATAJOS.flatMap(({ teclas, separador = ' + ', accion }) => {
    const combinacion = teclas.flatMap((tecla, indice) => (indice === 0 ? [crear('kbd', { texto: tecla })] : [separador, crear('kbd', { texto: tecla })]));
    return [crear('dt', {}, combinacion), crear('dd', { texto: accion })];
  });
  return crear('dl', { clase: 'atajos' }, filas);
}

function crearChuleta(nivel) {
  return crear('ul', { clase: 'chuleta' }, nivel.chuleta.map(({ codigo, explicacion }) =>
    crear('li', {}, [crear('code', { texto: codigo }), crear('span', { texto: explicacion })]),
  ));
}

/** Rellena el diálogo según la vista: en un ejercicio añade consejo y chuleta. */
function pintarContenido(contenedor, contexto) {
  const secciones = [];

  if (contexto?.obtenerConsejo) {
    const consejo = contexto.obtenerConsejo();
    secciones.push(crearSeccion('Qué puedes hacer ahora', [
      crear('div', { clase: 'consejo' }, consejo.map((parrafo) => crear('p', {}, textoConCodigo(parrafo)))),
    ]));
  }

  secciones.push(crearSeccion('Cómo funciona learnJS', [crearListaTextos(PASOS_GENERALES)]));
  secciones.push(crearSeccion('Atajos de teclado', [crearAtajos()]));

  if (contexto?.nivel) {
    secciones.push(crearSeccion(`Chuleta: ${contexto.nivel.titulo}`, [crearChuleta(contexto.nivel)]));
  }

  contenedor.replaceChildren(...secciones);
}

/**
 * Conecta el botón, el atajo «?» y el diálogo.
 * `obtenerContexto` devuelve la información de la vista actual (o null en el mapa).
 */
export function inicializarAyuda({ boton, dialogo, obtenerContexto }) {
  const contenido = dialogo.querySelector('#ayuda-contenido');

  function abrir() {
    if (dialogo.open) return;
    pintarContenido(contenido, obtenerContexto());
    dialogo.showModal();
    contenido.scrollTop = 0;
  }

  boton.addEventListener('click', abrir);

  dialogo.addEventListener('click', (evento) => {
    // Clic en el botón Cerrar o en el fondo oscuro (el propio <dialog>).
    if (evento.target.closest('[data-cerrar-ayuda]') || evento.target === dialogo) dialogo.close();
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== '?' || esCampoDeTexto(evento.target) || evento.ctrlKey || evento.metaKey) return;
    evento.preventDefault();
    abrir();
  });
}

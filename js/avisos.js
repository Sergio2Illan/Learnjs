// Avisos de «medalla conseguida». Se anuncian al lector de pantalla y se pueden cerrar.
// Se ocultan solos (la medalla queda en la vitrina), pero nunca mientras el ratón o el foco están encima.

import { crear, anunciar } from './dom.js';
import { RAREZAS } from './datos/medallas.js';

const DURACION_AVISO_MS = 10000;
const MAXIMO_AVISOS = 3;
const TAMANO_IMAGEN_PX = 56;

function obtenerLista() {
  const existente = document.querySelector('.avisos__lista');
  if (existente) return existente;
  const lista = crear('ol', { clase: 'avisos__lista' });
  document.body.append(crear('section', { clase: 'avisos', 'aria-label': 'Medallas conseguidas' }, lista));
  return lista;
}

function crearAviso(medalla) {
  const rareza = RAREZAS[medalla.rareza].toLowerCase();
  return crear('li', { clase: `aviso aviso--${medalla.rareza}` }, [
    crear('img', { clase: 'aviso__imagen', src: medalla.imagen, alt: '', width: TAMANO_IMAGEN_PX, height: TAMANO_IMAGEN_PX }),
    crear('div', { clase: 'aviso__texto' }, [
      crear('p', { clase: 'aviso__etiqueta', texto: `Medalla ${rareza} conseguida` }),
      crear('p', { clase: 'aviso__nombre', texto: medalla.nombre }),
      crear('p', { clase: 'aviso__descripcion', texto: medalla.descripcion }),
    ]),
    crear('button', { type: 'button', clase: 'aviso__cerrar', 'aria-label': `Cerrar aviso de ${medalla.nombre}`, texto: '×' }),
  ]);
}

/** Cierra el aviso sin perder el foco: si estaba dentro, pasa al contenido principal. */
function cerrarAviso(aviso, temporizador) {
  clearTimeout(temporizador.id);
  if (!aviso.isConnected) return;
  const teniaFoco = aviso.contains(document.activeElement);
  const lista = aviso.parentElement;
  aviso.remove();
  if (lista.children.length === 0) lista.closest('.avisos').remove();
  if (teniaFoco) document.querySelector('#contenido')?.focus();
}

function activarAviso(aviso) {
  const temporizador = { id: null };
  const cerrar = () => cerrarAviso(aviso, temporizador);
  const programar = () => {
    clearTimeout(temporizador.id);
    temporizador.id = setTimeout(cerrar, DURACION_AVISO_MS);
  };
  const pausar = () => clearTimeout(temporizador.id);
  const reanudar = () => {
    if (aviso.matches(':hover') || aviso.contains(document.activeElement)) return;
    programar();
  };

  aviso.querySelector('.aviso__cerrar').addEventListener('click', cerrar);
  aviso.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrar();
  });
  aviso.addEventListener('pointerenter', pausar);
  aviso.addEventListener('pointerleave', reanudar);
  aviso.addEventListener('focusin', pausar);
  aviso.addEventListener('focusout', () => requestAnimationFrame(reanudar));
  programar();
  return aviso;
}

function describir(medallas) {
  if (medallas.length === 1) {
    const [medalla] = medallas;
    return `Medalla conseguida: ${medalla.nombre}. ${medalla.descripcion}`;
  }
  return `Has conseguido ${medallas.length} medallas: ${medallas.map(({ nombre }) => nombre).join(', ')}.`;
}

export function mostrarMedallasNuevas(medallas) {
  if (medallas.length === 0) return;
  const lista = obtenerLista();
  medallas.forEach((medalla) => lista.append(activarAviso(crearAviso(medalla))));
  // Si llegan muchas a la vez, solo se ven las últimas; todas quedan en la vitrina.
  [...lista.children].slice(0, -MAXIMO_AVISOS).forEach((aviso) => aviso.remove());
  anunciar(describir(medallas));
}

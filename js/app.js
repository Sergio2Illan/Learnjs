// Punto de entrada: enrutado por hash y montaje de vistas.
// Rutas: #/ (inicio), #/niveles | #/como-funciona | #/progreso (secciones del inicio), #/nivel/ejercicio.

import { niveles } from './datos/niveles.js';
import * as progreso from './progreso.js';
import { renderizarMapa } from './vistas/mapa.js';
import { renderizarEjercicio } from './vistas/ejercicio.js';
import { inicializarAyuda } from './ayuda.js';
import { otorgarMedallasNuevas } from './medallas.js';
import { mostrarMedallasNuevas } from './avisos.js';

const NOMBRE_APP = 'learnJS';
const PATRON_RUTA_INICIO = /^#\/(niveles|como-funciona|progreso)?$/;
const PATRON_RUTA_EJERCICIO = /^#\/([\w-]+)\/([\w-]+)$/;
const AVISO_NO_DISPONIBLE = 'Ese ejercicio no existe o su nivel aún está bloqueado. Elige uno de los disponibles.';

const contenedor = document.querySelector('#contenido');
const menu = document.querySelector('.menu');
const enlacesMenu = [...menu.querySelectorAll('[data-seccion]')];

let vistaActual = null;
let esPrimeraCarga = true;

/** Marca en el menú la sección visible (o ninguna). */
function marcarSeccionActiva(seccion) {
  enlacesMenu.forEach((enlace) => {
    if (enlace.dataset.seccion === seccion) {
      enlace.setAttribute('aria-current', 'location');
      return;
    }
    enlace.removeAttribute('aria-current');
  });
}

function buscarEjercicio(idNivel, idEjercicio) {
  const indiceNivel = niveles.findIndex((nivel) => nivel.id === idNivel);
  if (indiceNivel === -1 || !progreso.nivelDesbloqueado(niveles, indiceNivel)) return null;
  const nivel = niveles[indiceNivel];
  const indiceEjercicio = nivel.ejercicios.findIndex((ejercicio) => ejercicio.id === idEjercicio);
  if (indiceEjercicio === -1) return null;
  return { nivel, indiceNivel, ejercicio: nivel.ejercicios[indiceEjercicio], indiceEjercicio };
}

/** Enlace al que ir tras completar un ejercicio. */
function calcularSiguiente({ nivel, indiceNivel, indiceEjercicio }) {
  const siguienteEnNivel = nivel.ejercicios[indiceEjercicio + 1];
  if (siguienteEnNivel) {
    return { href: `#/${nivel.id}/${siguienteEnNivel.id}`, texto: `Siguiente: ${siguienteEnNivel.titulo}` };
  }
  const siguienteNivel = niveles[indiceNivel + 1];
  if (!siguienteNivel) return { href: '#/progreso', texto: '¡Has terminado todos los niveles! Ver tu progreso' };
  if (!progreso.nivelDesbloqueado(niveles, indiceNivel + 1)) {
    return { href: '#/niveles', texto: 'Volver al temario: te quedan ejercicios en este nivel' };
  }
  return {
    href: `#/${siguienteNivel.id}/${siguienteNivel.ejercicios[0].id}`,
    texto: `Empezar el nivel ${indiceNivel + 2}: ${siguienteNivel.titulo}`,
  };
}

function crearInicio(seccion, aviso) {
  return renderizarMapa(contenedor, { niveles, aviso, seccionInicial: seccion, alCambiarSeccion: marcarSeccionActiva });
}

function crearVista(hash) {
  const rutaInicio = hash.match(PATRON_RUTA_INICIO);
  if (!hash || rutaInicio) return crearInicio(rutaInicio?.[1]);

  const rutaEjercicio = hash.match(PATRON_RUTA_EJERCICIO);
  const encontrado = rutaEjercicio && buscarEjercicio(rutaEjercicio[1], rutaEjercicio[2]);
  if (!encontrado) return crearInicio(undefined, AVISO_NO_DISPONIBLE);

  return renderizarEjercicio(contenedor, {
    ...encontrado,
    obtenerSiguiente: () => calcularSiguiente(encontrado),
  });
}

function resolverRuta() {
  const { hash } = window.location;
  // Los anclajes normales (como «Saltar al contenido») no son rutas.
  if (hash && !hash.startsWith('#/')) return;

  // Si ya estamos en el inicio y solo cambia la sección, no se rehace la vista: la constelación cambia de forma.
  const rutaInicio = hash.match(PATRON_RUTA_INICIO);
  if (vistaActual?.esInicio && rutaInicio) {
    if (rutaInicio[1]) vistaActual.irASeccion(rutaInicio[1]);
    else vistaActual.irASeccion('inicio');
    return;
  }

  vistaActual?.destruir();
  marcarSeccionActiva(null);
  vistaActual = crearVista(hash);
  document.title = `${vistaActual.tituloDocumento} · ${NOMBRE_APP}`;
  if (!rutaInicio?.[1]) window.scrollTo(0, 0);

  // Al cambiar de vista se lleva el foco al título para que el lector de pantalla lo anuncie.
  if (!esPrimeraCarga) vistaActual.titulo.focus({ preventScroll: true });
  esPrimeraCarga = false;
}

// Pulsar un enlace a la sección en la que ya está la URL no dispara hashchange: se resuelve a mano.
document.addEventListener('click', (evento) => {
  const enlace = evento.target.closest('a[href^="#/"]');
  if (!enlace || enlace.getAttribute('href') !== window.location.hash || !vistaActual?.esInicio) return;
  const seccion = enlace.getAttribute('href').match(PATRON_RUTA_INICIO)?.[1];
  evento.preventDefault();
  vistaActual.irASeccion(seccion ?? 'inicio');
});

// Pasar el ratón o el foco por el menú inclina la constelación hacia esa sección; al salir, vuelve.
menu.addEventListener('pointerover', (evento) => {
  const enlace = evento.target.closest('[data-seccion]');
  if (enlace) vistaActual?.previsualizarSeccion?.(enlace.dataset.seccion);
});
menu.addEventListener('focusin', (evento) => {
  const enlace = evento.target.closest('[data-seccion]');
  if (enlace) vistaActual?.previsualizarSeccion?.(enlace.dataset.seccion);
});
menu.addEventListener('pointerleave', () => vistaActual?.restaurarSeccion?.());
menu.addEventListener('focusout', (evento) => {
  if (!menu.contains(evento.relatedTarget)) vistaActual?.restaurarSeccion?.();
});

inicializarAyuda({
  boton: document.querySelector('#boton-ayuda'),
  dialogo: document.querySelector('#dialogo-ayuda'),
  obtenerContexto: () => vistaActual?.contextoAyuda ?? null,
});

// El scroll lo decide la ruta (#/niveles…), no la posición que recuerda el navegador.
window.history.scrollRestoration = 'manual';
window.addEventListener('hashchange', resolverRuta);
// Guarda el código pendiente si se cierra o recarga la pestaña.
window.addEventListener('pagehide', () => vistaActual?.guardarPendiente?.());

// Antes de pintar, para que la vitrina ya incluya lo ganado con progreso anterior a las medallas.
const medallasPendientes = otorgarMedallasNuevas();
resolverRuta();
mostrarMedallasNuevas(medallasPendientes);

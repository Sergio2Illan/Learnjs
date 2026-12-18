// Vista de inicio: portada con la constelación de partículas, temario, método y progreso.

import { crear, anunciar } from '../dom.js';
import { crearConstelacion } from '../constelacion.js';
import * as progreso from '../progreso.js';
import { obtenerEstadoMedallas } from '../medallas.js';
import { RAREZAS } from '../datos/medallas.js';

const MENSAJE_CONFIRMAR_REINICIO = 'Se borrará tu progreso, las medallas y todo el código guardado. ¿Seguro que quieres reiniciar?';
const AVISO_ALMACENAMIENTO = 'No se pudo guardar el cambio: el navegador no permite usar el almacenamiento local.';

// Qué forma toma la constelación en cada sección, hacia dónde se inclina y en qué lado de la pantalla se coloca.
const ENCUADRES = {
  inicio: { forma: 'llaves', giro: -0.3, posicionX: 0.75 },
  niveles: { forma: 'escalera', giro: 0.2, posicionX: 0.72 },
  'como-funciona': { forma: 'ciclo', giro: -0.25, posicionX: 0.24 },
  progreso: { forma: 'medalla', giro: 0.3, posicionX: 0.77 },
};

// Una sección cuenta como activa cuando cruza la franja central de la pantalla.
const MARGEN_OBSERVADOR = '-45% 0px -45% 0px';

const PASOS_METODO = [
  { titulo: 'Escribe', texto: 'Un editor con autocompletado: escribe dos letras o pulsa Ctrl + Espacio y elige con las flechas.' },
  { titulo: 'Mira', texto: 'La vista previa y la consola se actualizan mientras escribes. Los errores salen traducidos y con su línea.' },
  { titulo: 'Comprueba', texto: 'Pruebas automáticas te dicen qué objetivo falla y por qué. Si te atascas, tres pistas y, al final, la solución.' },
];

const formatearNumero = (numero) => String(numero).padStart(2, '0');

function contarTotales(niveles) {
  const total = niveles.reduce((suma, nivel) => suma + nivel.ejercicios.length, 0);
  const hechos = niveles.reduce((suma, nivel) => suma + progreso.contarCompletados(nivel), 0);
  return { total, hechos };
}

/** Primer ejercicio sin completar de un nivel abierto: es adonde lleva el botón principal. */
function buscarSiguientePendiente(niveles) {
  const candidatos = niveles.flatMap((nivel, indice) =>
    progreso.nivelDesbloqueado(niveles, indice) ? nivel.ejercicios.map((ejercicio) => ({ nivel, ejercicio })) : [],
  );
  return candidatos.find(({ nivel, ejercicio }) => !progreso.estaCompletado(progreso.claveEjercicio(nivel, ejercicio))) ?? null;
}

function crearHero(niveles, aviso) {
  const siguiente = buscarSiguientePendiente(niveles);
  const { hechos } = contarTotales(niveles);
  const destino = siguiente ?? { nivel: niveles[0], ejercicio: niveles[0].ejercicios[0] };
  const textoBoton = siguiente
    ? `${hechos === 0 ? 'Empezar' : 'Continuar'}: ${siguiente.ejercicio.titulo}`
    : 'Repasar desde el principio';

  return crear('section', { clase: 'hero', 'data-seccion': 'inicio', 'aria-labelledby': 'hero-titulo' }, [
    crear('p', { clase: 'etiqueta', texto: 'JavaScript más allá de lo básico' }),
    crear('h1', { id: 'hero-titulo', clase: 'hero__titulo', tabindex: '-1' }, [
      'Aprende JS ',
      crear('span', { clase: 'hero__resalte', texto: 'construyendo' }),
      ' interfaces reales.',
    ]),
    crear('p', {
      clase: 'hero__texto',
      texto: 'Atributos data-*, desplegables, acordeones, filtros, analíticas, clases, promesas, formularios, APIs y patrones de diseño. Ejercicios que se ejecutan en tu navegador y se corrigen al momento.',
    }),
    crear('div', { clase: 'hero__acciones' }, [
      crear('a', { clase: 'boton boton--acento', href: `#/${destino.nivel.id}/${destino.ejercicio.id}`, texto: textoBoton }),
      crear('a', { clase: 'enlace-flecha', href: '#/niveles', texto: 'Ver el temario' }),
    ]),
    aviso ? crear('p', { clase: 'aviso', role: 'alert', texto: aviso }) : null,
  ]);
}

function crearEnlaceEjercicio(nivel, ejercicio, desbloqueado) {
  const completado = progreso.estaCompletado(progreso.claveEjercicio(nivel, ejercicio));
  const hijos = [
    crear('span', { clase: `icono-estado${completado ? ' icono-estado--ok' : ''}`, 'aria-hidden': 'true', texto: completado ? '✓' : '' }),
    crear('span', { clase: 'enlace-ejercicio__texto', texto: ejercicio.titulo }),
    completado ? crear('span', { clase: 'visualmente-oculto', texto: ' (completado)' }) : null,
  ];
  if (!desbloqueado) return crear('span', { clase: 'enlace-ejercicio enlace-ejercicio--bloqueado' }, hijos);
  return crear('a', { clase: 'enlace-ejercicio', href: `#/${nivel.id}/${ejercicio.id}` }, hijos);
}

function describirEstado(nivel, desbloqueado) {
  if (!desbloqueado) return 'Bloqueado · completa el nivel anterior';
  const hechos = progreso.contarCompletados(nivel);
  if (hechos === nivel.ejercicios.length) return 'Completado';
  return `${hechos} de ${nivel.ejercicios.length} completados`;
}

function crearNivel(nivel, indice, niveles) {
  const desbloqueado = progreso.nivelDesbloqueado(niveles, indice);
  const clases = ['nivel', !desbloqueado && 'nivel--bloqueado', progreso.nivelCompletado(nivel) && 'nivel--completado']
    .filter(Boolean).join(' ');

  return crear('li', { clase: clases }, [
    crear('span', { clase: 'nivel__numero', 'aria-hidden': 'true', texto: formatearNumero(indice + 1) }),
    crear('div', { clase: 'nivel__cuerpo' }, [
      crear('h3', { clase: 'nivel__titulo' }, [
        crear('span', { clase: 'visualmente-oculto', texto: `Nivel ${indice + 1}: ` }),
        nivel.titulo,
      ]),
      crear('p', { clase: 'nivel__estado', texto: describirEstado(nivel, desbloqueado) }),
      crear('p', { clase: 'nivel__descripcion', texto: nivel.descripcion }),
      crear('ul', { clase: 'nivel__ejercicios', 'aria-label': `Ejercicios de ${nivel.titulo}` },
        nivel.ejercicios.map((ejercicio) => crear('li', {}, crearEnlaceEjercicio(nivel, ejercicio, desbloqueado))),
      ),
    ]),
  ]);
}

function crearEncabezadoSeccion({ id, etiqueta, titulo }) {
  return [
    crear('p', { clase: 'etiqueta', texto: etiqueta }),
    crear('h2', { id: `${id}-titulo`, clase: 'seccion__titulo', tabindex: '-1', texto: titulo }),
  ];
}

function crearSeccionNiveles(niveles) {
  const { total } = contarTotales(niveles);
  return crear('section', { id: 'niveles', clase: 'seccion', 'data-seccion': 'niveles', 'aria-labelledby': 'niveles-titulo' }, [
    ...crearEncabezadoSeccion({ id: 'niveles', etiqueta: '01 — Temario', titulo: `${niveles.length} niveles. ${total} ejercicios.` }),
    crear('ol', { clase: 'niveles' }, niveles.map((nivel, indice) => crearNivel(nivel, indice, niveles))),
  ]);
}

function crearSeccionMetodo() {
  return crear('section', {
    id: 'como-funciona',
    clase: 'seccion seccion--derecha',
    'data-seccion': 'como-funciona',
    'aria-labelledby': 'como-funciona-titulo',
  }, [
    ...crearEncabezadoSeccion({ id: 'como-funciona', etiqueta: '02 — Método', titulo: 'Escribe. Mira. Comprueba.' }),
    crear('ol', { clase: 'pasos' }, PASOS_METODO.map(({ titulo, texto }) =>
      crear('li', { clase: 'paso' }, [crear('h3', { clase: 'paso__titulo', texto: titulo }), crear('p', { clase: 'paso__texto', texto })]),
    )),
    crear('p', { clase: 'seccion__nota' }, ['¿Dudas en cualquier momento? Pulsa ', crear('kbd', { texto: '?' }), ' o el botón Ayuda.']),
  ]);
}

const formatoFecha = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' });
const TAMANO_MEDALLA_PX = 96;

function crearMedalla(medalla) {
  const conseguida = medalla.fecha !== null;
  const clases = ['medalla', `medalla--${medalla.rareza}`, !conseguida && 'medalla--bloqueada'].filter(Boolean).join(' ');
  return crear('li', { clase: clases }, [
    crear('img', { clase: 'medalla__imagen', src: medalla.imagen, alt: '', width: TAMANO_MEDALLA_PX, height: TAMANO_MEDALLA_PX, loading: 'lazy' }),
    crear('p', { clase: 'medalla__rareza', texto: RAREZAS[medalla.rareza] }),
    crear('p', { clase: 'medalla__nombre', texto: medalla.nombre }),
    crear('p', { clase: 'medalla__descripcion', texto: medalla.descripcion }),
    crear('p', { clase: 'medalla__estado', texto: conseguida ? `Conseguida el ${formatoFecha.format(medalla.fecha)}` : 'Bloqueada' }),
  ]);
}

function crearVitrina() {
  const medallas = obtenerEstadoMedallas();
  const conseguidas = medallas.filter(({ fecha }) => fecha !== null).length;
  return crear('div', { clase: 'vitrina' }, [
    crear('h3', { id: 'medallas-titulo', clase: 'vitrina__titulo', texto: 'Medallas' }),
    crear('p', { clase: 'vitrina__resumen', texto: `${conseguidas} de ${medallas.length} conseguidas` }),
    crear('ul', { clase: 'vitrina__lista', 'aria-labelledby': 'medallas-titulo' }, medallas.map(crearMedalla)),
  ]);
}

function crearSeccionProgreso(niveles) {
  const { total, hechos } = contarTotales(niveles);
  return crear('section', { id: 'progreso', clase: 'seccion', 'data-seccion': 'progreso', 'aria-labelledby': 'progreso-titulo' }, [
    ...crearEncabezadoSeccion({ id: 'progreso', etiqueta: '03 — Tu progreso', titulo: 'Lo que llevas hecho.' }),
    crear('p', { clase: 'marcador' }, [
      crear('span', { clase: 'marcador__numero', texto: String(hechos) }),
      crear('span', { clase: 'marcador__total', texto: ` / ${total} ejercicios completados` }),
    ]),
    crear('p', { clase: 'seccion__texto', texto: 'Se guarda solo en este navegador. Si ya dominas un tema, desbloquea todos los niveles y salta al que quieras.' }),
    crear('div', { clase: 'grupo-botones' }, [
      progreso.estaTodoDesbloqueado()
        ? null
        : crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'desbloquear', texto: 'Desbloquear todos los niveles' }),
      crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'reiniciar', texto: 'Reiniciar progreso' }),
    ]),
    crearVitrina(),
  ]);
}

export function renderizarMapa(contenedor, { niveles, aviso, seccionInicial, alCambiarSeccion }) {
  const control = new AbortController();
  const { signal } = control;
  const lienzo = crear('canvas', { clase: 'constelacion', 'aria-hidden': 'true' });
  const botonPausa = crear('button', { type: 'button', clase: 'boton-pausa', 'aria-pressed': 'false', texto: 'Pausar animación' });
  const paginas = crear('div', { clase: 'inicio' });
  let avisoActual = aviso;
  let seccionActiva = 'inicio';
  let titulo = null;

  contenedor.replaceChildren(lienzo, paginas, botonPausa);
  const constelacion = crearConstelacion(lienzo, ENCUADRES[seccionInicial ?? 'inicio']);

  const observador = new IntersectionObserver((entradas) => {
    entradas.filter(({ isIntersecting }) => isIntersecting).forEach(({ target }) => {
      seccionActiva = target.dataset.seccion;
      constelacion.irA(ENCUADRES[seccionActiva]);
      alCambiarSeccion(seccionActiva);
    });
  }, { rootMargin: MARGEN_OBSERVADOR });

  function pintar() {
    observador.disconnect();
    paginas.replaceChildren(
      crearHero(niveles, avisoActual),
      crearSeccionNiveles(niveles),
      crearSeccionMetodo(),
      crearSeccionProgreso(niveles),
    );
    titulo = paginas.querySelector('#hero-titulo');
    paginas.querySelectorAll('[data-seccion]').forEach((seccion) => observador.observe(seccion));
  }

  /** Desplaza la página a una sección, lleva el foco a su título y cambia la forma de la constelación. */
  function irASeccion(seccion, { enfocar = true } = {}) {
    const elemento = paginas.querySelector(`[data-seccion="${seccion}"]`);
    if (!elemento) return;
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    elemento.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    if (enfocar) elemento.querySelector('h1, h2')?.focus({ preventScroll: true });
    constelacion.irA(ENCUADRES[seccion]);
  }

  const ACCIONES = {
    desbloquear: () => progreso.desbloquearTodo() && 'Todos los niveles están desbloqueados.',
    reiniciar: () => {
      if (!window.confirm(MENSAJE_CONFIRMAR_REINICIO)) return null;
      return progreso.reiniciarProgreso() && 'Progreso reiniciado.';
    },
  };

  paginas.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton) return;
    const mensaje = ACCIONES[boton.dataset.accion]();
    if (mensaje === null) return;
    avisoActual = mensaje ? null : AVISO_ALMACENAMIENTO;
    pintar();
    if (mensaje) anunciar(mensaje);
    // Al repintar desaparece el botón pulsado: el foco vuelve al título de la sección.
    paginas.querySelector('#progreso-titulo').focus();
  }, { signal });

  // WCAG 2.2.2: una animación continua debe poder pausarse.
  botonPausa.addEventListener('click', () => {
    const pausado = botonPausa.getAttribute('aria-pressed') !== 'true';
    botonPausa.setAttribute('aria-pressed', String(pausado));
    botonPausa.textContent = pausado ? 'Reanudar animación' : 'Pausar animación';
    constelacion.pausar(pausado);
  }, { signal });

  pintar();
  if (seccionInicial) requestAnimationFrame(() => irASeccion(seccionInicial, { enfocar: false }));

  return {
    // Getter: tras repintar, el título es un elemento nuevo.
    get titulo() {
      return titulo;
    },
    tituloDocumento: 'Inicio',
    contextoAyuda: null,
    esInicio: true,
    irASeccion,
    // Al señalar el menú solo gira: cambiar de lado sin desplazar la página taparía el texto visible.
    previsualizarSeccion: (seccion) => constelacion.irA({ ...ENCUADRES[seccionActiva], giro: ENCUADRES[seccion].giro }),
    restaurarSeccion: () => constelacion.irA(ENCUADRES[seccionActiva]),
    destruir() {
      observador.disconnect();
      constelacion.destruir();
      control.abort();
    },
  };
}

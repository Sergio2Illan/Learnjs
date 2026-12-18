// Vista de un ejercicio: enunciado, objetivos, pistas, editor, vista previa, consola y pruebas.

import { crear, textoConCodigo, textoPlano, anunciar } from '../dom.js';
import { crearEditor } from '../editor.js';
import { construirDocumento, ejecutarPruebas, leerMensaje } from '../ejecutor.js';
import { retrasar, traducirError } from '../utilidades.js';
import * as progreso from '../progreso.js';
import { otorgarMedallasNuevas } from '../medallas.js';
import { mostrarMedallasNuevas } from '../avisos.js';
import { sugerenciasBase } from '../datos/sugerencias.js';

const RETARDO_CAMBIOS_MS = 600;
const NIVELES_CONSOLA = new Set(['log', 'info', 'warn', 'error']);
const MENSAJE_REEMPLAZAR = 'Esto reemplazará el código del editor. ¿Continuar?';
const ICONOS = { pendiente: '', ok: '✓', falla: '✗' };
const TEXTO_ESTADO = { pendiente: 'pendiente', ok: 'superado', falla: 'falla' };

function crearMigas(nivel, indiceNivel, ejercicio) {
  return crear('nav', { clase: 'migas', 'aria-label': 'Ruta de navegación' }, crear('ol', {}, [
    crear('li', {}, crear('a', { href: '#/niveles', texto: 'Temario' })),
    crear('li', { texto: `Nivel ${indiceNivel + 1}: ${nivel.titulo}` }),
    crear('li', { 'aria-current': 'page', texto: ejercicio.titulo }),
  ]));
}

function crearObjetivo(prueba) {
  return crear('li', { clase: 'objetivo' }, [
    crear('span', { clase: 'icono-estado', 'aria-hidden': 'true' }),
    crear('span', {}, [
      textoConCodigo(prueba.descripcion),
      crear('span', { clase: 'visualmente-oculto', 'data-estado': '', texto: ` (${TEXTO_ESTADO.pendiente})` }),
    ]),
    crear('p', { clase: 'objetivo__mensaje', hidden: true }),
  ]);
}

function pintarObjetivo(elemento, estado, mensaje = '') {
  const icono = elemento.querySelector('.icono-estado');
  icono.className = `icono-estado${estado === 'pendiente' ? '' : ` icono-estado--${estado}`}`;
  icono.textContent = ICONOS[estado];
  elemento.querySelector('[data-estado]').textContent = ` (${TEXTO_ESTADO[estado]})`;
  const parrafo = elemento.querySelector('.objetivo__mensaje');
  parrafo.textContent = mensaje;
  parrafo.hidden = !mensaje;
}

export function renderizarEjercicio(contenedor, { nivel, indiceNivel, ejercicio, indiceEjercicio, obtenerSiguiente }) {
  const control = new AbortController();
  const { signal } = control;
  const clave = progreso.claveEjercicio(nivel, ejercicio);
  const estado = { resultados: null, pistasMostradas: 0, comprobando: false, primeraLinea: 1 };

  // ---------- Guía (columna izquierda) ----------

  const titulo = crear('h1', { id: 'titulo-ejercicio', clase: 'ejercicio__titulo', tabindex: '-1', texto: ejercicio.titulo });
  const objetivos = ejercicio.pruebas.map(crearObjetivo);
  const resumen = crear('p', { clase: 'resumen', role: 'status', texto: 'Aún no has comprobado tu código.' });
  const zonaExito = crear('div', { clase: 'exito', hidden: true, tabindex: '-1' });
  const listaPistas = crear('ol', { clase: 'pistas', hidden: true });
  const botonPista = crear('button', { type: 'button', clase: 'boton boton--fantasma' });

  const guia = crear('section', { clase: 'ejercicio__guia', 'aria-labelledby': 'titulo-ejercicio' }, [
    crear('div', {}, [
      crear('p', {
        clase: 'ejercicio__etiqueta',
        texto: `Nivel ${indiceNivel + 1} · Ejercicio ${indiceEjercicio + 1} de ${nivel.ejercicios.length}`,
      }),
      titulo,
    ]),
    crear('div', { clase: 'ejercicio__enunciado' }, ejercicio.enunciado.map((parrafo) => crear('p', {}, textoConCodigo(parrafo)))),
    crear('div', { clase: 'tarjeta' }, [
      crear('h2', { texto: 'Objetivos' }),
      crear('ul', { clase: 'objetivos' }, objetivos),
      resumen,
    ]),
    zonaExito,
    crear('div', { clase: 'tarjeta' }, [
      crear('h2', { texto: 'Pistas' }),
      listaPistas,
      botonPista,
    ]),
    crear('details', { clase: 'plegable' }, [
      crear('summary', { texto: 'HTML con el que trabajas' }),
      crear('div', { clase: 'plegable__cuerpo' }, crear('pre', { clase: 'codigo' }, crear('code', { texto: ejercicio.html.trim() }))),
    ]),
    crear('details', { clase: 'plegable', 'data-solucion': true }, [
      crear('summary', { texto: 'Ver la solución' }),
      crear('div', { clase: 'plegable__cuerpo' }, [
        crear('p', { clase: 'texto-suave', texto: 'Inténtalo antes con las pistas: se aprende mucho más.' }),
        crear('pre', { clase: 'codigo' }, crear('code', { texto: ejercicio.solucion })),
        crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'usar-solucion', texto: 'Copiar la solución al editor' }),
      ]),
    ]),
  ]);

  // ---------- Zona de trabajo (columna derecha) ----------

  const estadoGuardado = crear('p', { clase: 'acciones__estado', texto: 'Se guarda automáticamente' });
  const botonComprobar = crear('button', {
    type: 'button',
    clase: 'boton boton--acento',
    'data-accion': 'comprobar',
    'aria-keyshortcuts': 'Control+Enter',
    texto: 'Comprobar',
  });
  const vistaPrevia = crear('iframe', { clase: 'vista-previa', title: 'Vista previa del ejercicio', sandbox: 'allow-scripts allow-forms' });
  const consola = crear('ol', { clase: 'consola', 'aria-labelledby': 'consola-titulo' });

  const editor = crearEditor({
    id: 'editor-codigo',
    codigo: progreso.obtenerCodigoGuardado(clave) ?? ejercicio.codigoInicial,
    etiquetadoPor: 'editor-titulo',
    descritoPor: 'editor-ayuda',
    sugerencias: [...nivel.sugerencias, ...sugerenciasBase],
    alCambiar: () => alEditar(),
  });

  const trabajo = crear('section', { clase: 'ejercicio__trabajo', 'aria-label': 'Zona de trabajo' }, [
    crear('div', {}, [
      crear('h2', { id: 'editor-titulo', texto: 'Tu código (JavaScript)' }),
      editor.elemento,
      crear('p', { id: 'editor-ayuda', clase: 'editor__ayuda' }, [
        crear('kbd', { texto: 'Ctrl' }), ' + ', crear('kbd', { texto: 'Espacio' }), ' sugerencias · ',
        crear('kbd', { texto: 'Ctrl' }), ' + ', crear('kbd', { texto: 'Enter' }), ' comprobar · ',
        crear('kbd', { texto: 'Esc' }), ' y luego ', crear('kbd', { texto: 'Tab' }), ' para salir del editor',
      ]),
    ]),
    crear('div', { clase: 'acciones' }, [
      botonComprobar,
      crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'restablecer', texto: 'Restablecer código' }),
      estadoGuardado,
    ]),
    crear('div', {}, [
      crear('div', { clase: 'subtitulo-fila' }, [
        crear('h2', { texto: 'Vista previa' }),
        crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'recargar', texto: 'Recargar' }),
      ]),
      vistaPrevia,
    ]),
    crear('div', {}, [
      crear('div', { clase: 'subtitulo-fila' }, [
        crear('h2', { id: 'consola-titulo', texto: 'Consola' }),
        crear('button', { type: 'button', clase: 'boton boton--fantasma', 'data-accion': 'limpiar-consola', texto: 'Limpiar' }),
      ]),
      consola,
    ]),
  ]);

  // ---------- Lógica ----------

  function limpiarConsola() {
    consola.replaceChildren(crear('li', { clase: 'consola__vacia', texto: 'Aquí aparecerán tus console.log y los errores.' }));
  }

  function escribirEnConsola(nivelMensaje, texto) {
    consola.querySelector('.consola__vacia')?.remove();
    consola.append(crear('li', { clase: `consola__linea--${nivelMensaje}`, texto }));
    consola.scrollTop = consola.scrollHeight;
  }

  function actualizarVistaPrevia() {
    limpiarConsola();
    const { documento, primeraLinea } = construirDocumento({ html: ejercicio.html, css: ejercicio.css, codigo: editor.obtenerCodigo() });
    estado.primeraLinea = primeraLinea;
    vistaPrevia.srcdoc = documento;
  }

  function guardar() {
    const guardado = progreso.guardarCodigo(clave, editor.obtenerCodigo());
    estadoGuardado.textContent = guardado ? 'Guardado automáticamente' : 'No se pudo guardar: el navegador bloquea el almacenamiento.';
    estadoGuardado.classList.toggle('acciones__estado--error', !guardado);
  }

  const aplicarCambios = retrasar(() => {
    guardar();
    actualizarVistaPrevia();
  }, RETARDO_CAMBIOS_MS);

  function alEditar() {
    estadoGuardado.textContent = 'Cambios sin guardar…';
    aplicarCambios();
  }

  function actualizarBotonPista() {
    const total = ejercicio.pistas.length;
    const agotadas = estado.pistasMostradas >= total;
    botonPista.textContent = agotadas ? 'No hay más pistas' : `Mostrar pista ${estado.pistasMostradas + 1} de ${total}`;
    botonPista.setAttribute('aria-disabled', String(agotadas));
  }

  function mostrarPista() {
    if (estado.pistasMostradas >= ejercicio.pistas.length) return;
    const pista = ejercicio.pistas[estado.pistasMostradas];
    estado.pistasMostradas += 1;
    progreso.registrarPista(clave, estado.pistasMostradas);
    listaPistas.hidden = false;
    listaPistas.append(crear('li', {}, textoConCodigo(pista)));
    actualizarBotonPista();
    anunciar(`Pista ${estado.pistasMostradas}: ${textoPlano(pista)}`);
  }

  function mostrarExito() {
    const siguiente = obtenerSiguiente();
    zonaExito.replaceChildren(
      crear('h2', { texto: '¡Ejercicio completado!' }),
      crear('p', { texto: 'Todas las pruebas pasan. Puedes seguir mejorando tu código o continuar.' }),
      crear('a', { clase: 'boton boton--acento', href: siguiente.href, texto: siguiente.texto }),
    );
    zonaExito.hidden = false;
  }

  function pintarResultados(resultados) {
    resultados.forEach(({ ok, mensaje }, indice) => {
      pintarObjetivo(objetivos[indice], ok ? 'ok' : 'falla', ok ? '' : traducirError(mensaje));
    });
    const superados = resultados.filter(({ ok }) => ok).length;
    const todos = superados === resultados.length;
    resumen.textContent = todos
      ? `¡${superados} de ${resultados.length} objetivos superados!`
      : `${superados} de ${resultados.length} objetivos superados. Revisa los marcados con ✗.`;

    if (!todos) {
      zonaExito.hidden = true;
      return;
    }
    if (!progreso.marcarCompletado(clave)) {
      resumen.textContent += ' No se pudo guardar el progreso en este navegador.';
    }
    mostrarExito();
  }

  async function comprobar() {
    if (estado.comprobando) return;
    estado.comprobando = true;
    // aria-disabled en vez de disabled: así el botón no pierde el foco mientras se comprueba.
    botonComprobar.setAttribute('aria-disabled', 'true');
    botonComprobar.textContent = 'Comprobando…';
    resumen.textContent = 'Comprobando…';
    aplicarCambios.ejecutarYa();

    try {
      progreso.registrarIntento(clave);
      estado.resultados = await ejecutarPruebas(ejercicio, editor.obtenerCodigo());
      pintarResultados(estado.resultados);
      mostrarMedallasNuevas(otorgarMedallasNuevas());
    } catch (error) {
      resumen.textContent = `No se pudieron ejecutar las pruebas: ${error.message}`;
    } finally {
      estado.comprobando = false;
      botonComprobar.removeAttribute('aria-disabled');
      botonComprobar.textContent = 'Comprobar';
    }
  }

  function reemplazarCodigo(codigo) {
    if (!window.confirm(MENSAJE_REEMPLAZAR)) return;
    editor.ponerCodigo(codigo);
    aplicarCambios.ejecutarYa();
    editor.enfocar();
  }

  /** Consejo contextual para la ayuda en línea, según en qué punto está el usuario. */
  function obtenerConsejo() {
    const pistasRestantes = ejercicio.pistas.length - estado.pistasMostradas;
    const textoPistas = pistasRestantes > 0
      ? `Te quedan ${pistasRestantes} pistas en la sección «Pistas».`
      : 'Ya has visto todas las pistas; si sigues atascado, mira la solución y vuelve a escribirla tú.';

    if (!estado.resultados) {
      return [
        'Lee el enunciado y el HTML del ejercicio, escribe tu solución y pulsa «Comprobar» (`Ctrl + Enter`).',
        'Escribe un par de letras para ver sugerencias, o pulsa `Ctrl + Espacio`.',
        textoPistas,
      ];
    }
    const primeraFalla = estado.resultados.findIndex(({ ok }) => !ok);
    if (primeraFalla === -1) {
      return ['¡Ejercicio completado! Pasa al siguiente desde el aviso verde o vuelve al mapa de niveles.'];
    }
    const { mensaje } = estado.resultados[primeraFalla];
    return [
      `Empieza por este objetivo: «${ejercicio.pruebas[primeraFalla].descripcion}».`,
      `Qué ha fallado: ${traducirError(mensaje)}`,
      'Usa `console.log` para inspeccionar valores: lo verás en la Consola.',
      textoPistas,
    ];
  }

  const ACCIONES = {
    comprobar,
    restablecer: () => reemplazarCodigo(ejercicio.codigoInicial),
    'usar-solucion': () => reemplazarCodigo(ejercicio.solucion),
    recargar: actualizarVistaPrevia,
    'limpiar-consola': limpiarConsola,
  };

  // ---------- Eventos ----------

  contenedor.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton) return;
    ACCIONES[boton.dataset.accion]?.();
  }, { signal });

  botonPista.addEventListener('click', mostrarPista, { signal });

  // toggle no burbujea: se escucha en captura para enterarse de cuándo se abre la solución (medallas).
  contenedor.addEventListener('toggle', (evento) => {
    if (evento.target.matches('[data-solucion]') && evento.target.open) progreso.registrarSolucionVista(clave);
  }, { capture: true, signal });

  document.addEventListener('keydown', (evento) => {
    if (!(evento.ctrlKey || evento.metaKey) || evento.key !== 'Enter') return;
    evento.preventDefault();
    comprobar();
  }, { signal });

  // Mensajes de la vista previa: consola y errores.
  window.addEventListener('message', (evento) => {
    if (evento.source !== vistaPrevia.contentWindow) return;
    const mensaje = leerMensaje(evento.data);
    if (!mensaje) return;
    if (mensaje.tipo === 'consola') {
      const nivelMensaje = NIVELES_CONSOLA.has(mensaje.datos.nivel) ? mensaje.datos.nivel : 'log';
      escribirEnConsola(nivelMensaje, String(mensaje.datos.texto ?? ''));
      return;
    }
    if (mensaje.tipo === 'error') {
      const lineaUsuario = Number(mensaje.datos.linea) - estado.primeraLinea + 1;
      const prefijo = lineaUsuario > 0 ? `Línea ${lineaUsuario}: ` : '';
      escribirEnConsola('error', `${prefijo}${traducirError(mensaje.datos.mensaje)}`);
    }
  }, { signal });

  // ---------- Montaje ----------

  contenedor.replaceChildren(
    crearMigas(nivel, indiceNivel, ejercicio),
    crear('div', { clase: 'ejercicio' }, [guia, trabajo]),
  );
  actualizarBotonPista();
  actualizarVistaPrevia();

  return {
    titulo,
    tituloDocumento: ejercicio.titulo,
    contextoAyuda: { nivel, obtenerConsejo },
    guardarPendiente: () => aplicarCambios.ejecutarYa(),
    destruir() {
      // Lo pendiente se guarda antes de salir para no perder lo último que se escribió.
      aplicarCambios.cancelar();
      guardar();
      editor.destruir();
      control.abort();
    },
  };
}

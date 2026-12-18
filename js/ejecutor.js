// Ejecuta el código del usuario en iframes aislados (sandbox sin allow-same-origin)
// y se comunica con ellos solo mediante postMessage.

import { crear } from './dom.js';

const TIEMPO_MAXIMO_PRUEBA_MS = 8000;
const ORIGEN_MENSAJES = 'learnjs';
const TIPOS_MENSAJE = new Set(['consola', 'error', 'resultado']);

const CSS_BASE_VISTA_PREVIA = `
  :root { color-scheme: dark; font-family: Inter, system-ui, -apple-system, 'Segoe UI', sans-serif; }
  body { margin: 0; padding: 1rem; background: #0b0b0d; color: #e6e6e6; line-height: 1.5; }
  button, input, select { font: inherit; }
  button { min-height: 2.25rem; padding: 0.4rem 0.875rem; border: 0; border-radius: 0.5rem;
    background: #ffffff; color: #000000; cursor: pointer; }
  input, select { min-height: 2.25rem; padding: 0.35rem 0.6rem; border: 1px solid #6a6b6c;
    border-radius: 0.5rem; background: #000000; color: #ffffff; }
  a { color: #ffb829; }
  :focus-visible { outline: 2px solid #ffb829; outline-offset: 2px; }
`;

/*
 * Se ejecuta DENTRO del iframe antes que el código del usuario (se inyecta con toString).
 * Reenvía la consola y los errores a la página principal y registra el último foco.
 */
function puente() {
  const enviar = (tipo, datos) => window.parent.postMessage({ origen: 'learnjs', tipo, datos }, '*');

  const describir = (valor) => {
    if (typeof valor === 'string') return valor;
    if (valor instanceof Element) {
      const id = valor.id ? `#${valor.id}` : '';
      const clases = valor.classList.length ? `.${[...valor.classList].join('.')}` : '';
      return `<${valor.tagName.toLowerCase()}${id}${clases}>`;
    }
    if (valor instanceof Error) return `${valor.name}: ${valor.message}`;
    if (typeof valor === 'function') return `ƒ ${valor.name || 'anónima'}()`;
    if (valor instanceof Map || valor instanceof Set) {
      return `${valor.constructor.name}(${valor.size}) ${JSON.stringify([...valor])}`;
    }
    try {
      const mostrarFunciones = (clave, dato) => (typeof dato === 'function' ? `ƒ ${dato.name || clave}()` : dato);
      return JSON.stringify(valor, mostrarFunciones, 2) ?? String(valor);
    } catch {
      return String(valor);
    }
  };

  ['log', 'info', 'warn', 'error'].forEach((metodo) => {
    const original = console[metodo];
    console[metodo] = (...argumentos) => {
      enviar('consola', { nivel: metodo, texto: argumentos.map(describir).join(' ') });
      original.apply(console, argumentos);
    };
  });

  window.__learnjsErrores = [];
  window.addEventListener('error', (evento) => {
    window.__learnjsErrores.push(evento.message);
    enviar('error', { mensaje: evento.message, linea: evento.lineno });
  });
  window.addEventListener('unhandledrejection', (evento) => {
    const mensaje = `Promesa rechazada sin capturar: ${describir(evento.reason)}`;
    window.__learnjsErrores.push(mensaje);
    enviar('error', { mensaje, linea: 0 });
  });

  // En un iframe en segundo plano el foco real puede no moverse: se anota el último focus() pedido.
  const enfocarOriginal = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function enfocar(...argumentos) {
    window.__learnjsFoco = this;
    return enfocarOriginal.apply(this, argumentos);
  };
}

/*
 * Se ejecuta DENTRO del iframe después del código del usuario.
 * Lanza una prueba con ayudantes y devuelve el resultado por postMessage.
 */
function arnes(codigoPrueba) {
  const enviar = (tipo, datos) => window.parent.postMessage({ origen: 'learnjs', tipo, datos }, '*');
  const estaVisible = (elemento) => !elemento.closest('[hidden]');

  const sonIguales = (a, b) => {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const clavesA = Object.keys(a);
    const clavesB = Object.keys(b);
    return clavesA.length === clavesB.length && clavesA.every((clave) => sonIguales(a[clave], b[clave]));
  };

  const ayudantes = {
    $: (selector) => document.querySelector(selector),
    $$: (selector) => [...document.querySelectorAll(selector)],
    esperar: (ms) => new Promise((resolver) => setTimeout(resolver, ms)),
    pulsar: (elemento) => {
      if (!elemento) throw new Error('No encuentro el elemento sobre el que hacer clic.');
      elemento.click();
    },
    pulsarTecla: (objetivo, tecla) => {
      const evento = new KeyboardEvent('keydown', { key: tecla, bubbles: true, cancelable: true });
      objetivo.dispatchEvent(evento);
      return evento;
    },
    escribir: (campo, texto) => {
      campo.value = texto;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    },
    elegir: (campo, valor) => {
      campo.value = valor;
      campo.dispatchEvent(new Event('change', { bubbles: true }));
    },
    afirmar: (condicion, mensaje) => {
      if (!condicion) throw new Error(mensaje);
    },
    tieneFoco: (elemento) => document.activeElement === elemento || window.__learnjsFoco === elemento,
    textosVisibles: (selector) =>
      [...document.querySelectorAll(selector)].filter(estaVisible).map((elemento) => elemento.textContent.trim()),
    iguales: sonIguales,
  };

  const primerError = () => window.__learnjsErrores[0];

  (async () => {
    if (primerError()) {
      enviar('resultado', { ok: false, mensaje: primerError() });
      return;
    }
    try {
      const FuncionAsincrona = (async () => {}).constructor;
      const prueba = new FuncionAsincrona(...Object.keys(ayudantes), codigoPrueba);
      const resultado = await prueba(...Object.values(ayudantes));
      if (primerError()) throw new Error(primerError());
      enviar('resultado', { ok: resultado !== false, mensaje: resultado === false ? 'Todavía no se cumple.' : '' });
    } catch (error) {
      enviar('resultado', { ok: false, mensaje: error instanceof Error ? error.message : String(error) });
    }
  })();
}

// Evita que un «</script>» dentro del código cierre la etiqueta antes de tiempo.
function protegerScript(codigo) {
  return codigo.replace(/<\/script/gi, '<\\/script');
}

function aJsonSeguro(valor) {
  return JSON.stringify(valor).replace(/</g, '\\u003c');
}

/**
 * Monta el documento completo del iframe.
 * `primeraLinea` indica en qué línea empieza el código del usuario, para traducir los errores.
 */
export function construirDocumento({ html = '', css = '', codigo, prueba }) {
  const cabecera = [
    '<!DOCTYPE html>',
    '<html lang="es">',
    '<head>',
    '<meta charset="utf-8">',
    `<style>${CSS_BASE_VISTA_PREVIA}${css}</style>`,
    `<script>(${puente.toString()})();</script>`,
    '</head>',
    '<body>',
    html,
    '<script>',
    '',
  ].join('\n');
  const scriptPrueba = prueba ? `<script>(${arnes.toString()})(${aJsonSeguro(prueba)});</script>` : '';
  const pie = ['', '</script>', scriptPrueba, '</body>', '</html>'].join('\n');

  return {
    documento: cabecera + protegerScript(codigo) + pie,
    primeraLinea: cabecera.split('\n').length,
  };
}

/** Valida un mensaje recibido de un iframe; devuelve null si no es nuestro. */
export function leerMensaje(datos) {
  const esValido = typeof datos === 'object' && datos !== null
    && datos.origen === ORIGEN_MENSAJES && TIPOS_MENSAJE.has(datos.tipo);
  if (!esValido) return null;
  return { tipo: datos.tipo, datos: typeof datos.datos === 'object' && datos.datos !== null ? datos.datos : {} };
}

/** Ejecuta una prueba en un iframe nuevo, para que cada prueba empiece desde cero. */
function ejecutarPrueba(ejercicio, codigo, prueba) {
  return new Promise((resolver) => {
    const iframe = crear('iframe', {
      clase: 'iframe-pruebas',
      // allow-forms hace falta para que se dispare submit; sigue sin allow-same-origin.
      sandbox: 'allow-scripts allow-forms',
      title: 'Ejecución de pruebas',
      'aria-hidden': 'true',
      tabindex: '-1',
    });

    const terminar = (resultado) => {
      clearTimeout(temporizador);
      window.removeEventListener('message', alRecibir);
      iframe.remove();
      resolver(resultado);
    };

    const alRecibir = (evento) => {
      if (evento.source !== iframe.contentWindow) return;
      const mensaje = leerMensaje(evento.data);
      if (mensaje?.tipo !== 'resultado') return;
      terminar({ ok: Boolean(mensaje.datos.ok), mensaje: String(mensaje.datos.mensaje ?? '') });
    };

    const temporizador = setTimeout(() => terminar({
      ok: false,
      mensaje: 'La prueba tardó demasiado. ¿Hay un bucle infinito o una promesa que nunca termina?',
    }), TIEMPO_MAXIMO_PRUEBA_MS);

    window.addEventListener('message', alRecibir);
    iframe.srcdoc = construirDocumento({ html: ejercicio.html, css: ejercicio.css, codigo, prueba: prueba.codigo }).documento;
    document.body.append(iframe);
  });
}

/** Lanza todas las pruebas del ejercicio en paralelo y devuelve sus resultados en orden. */
export function ejecutarPruebas(ejercicio, codigo) {
  return Promise.all(ejercicio.pruebas.map((prueba) => ejecutarPrueba(ejercicio, codigo, prueba)));
}

// Funciones puras reutilizables, sin DOM.

/** Retrasa `fn` hasta que pasen `espera` ms sin llamadas. Incluye `cancelar` y `ejecutarYa`. */
export function retrasar(fn, espera) {
  let temporizador = null;
  let ultimosArgumentos = [];

  const retrasada = (...argumentos) => {
    ultimosArgumentos = argumentos;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      temporizador = null;
      fn(...ultimosArgumentos);
    }, espera);
  };

  retrasada.cancelar = () => {
    clearTimeout(temporizador);
    temporizador = null;
  };

  // Útil al salir de una vista: guarda lo pendiente en lugar de perderlo.
  retrasada.ejecutarYa = () => {
    if (temporizador === null) return;
    retrasada.cancelar();
    fn(...ultimosArgumentos);
  };

  return retrasada;
}

// Mensajes de error frecuentes del navegador, traducidos y con una pista.
const TRADUCCIONES_ERROR = [
  {
    patron: /(\S+) is not defined/,
    traducir: ([, nombre]) => `«${nombre}» no está definido. ¿Lo has declarado o está mal escrito?`,
  },
  {
    patron: /(\S+) is not a function/,
    traducir: ([, nombre]) => `«${nombre}» no es una función. Revisa el nombre o qué devuelve.`,
  },
  {
    patron: /Cannot read properties of (null|undefined) \(reading '([^']+)'\)/,
    traducir: ([, valor, propiedad]) =>
      `Intentas leer «${propiedad}» de ${valor}. ¿Un querySelector no encontró el elemento o falta un return?`,
  },
  {
    patron: /Cannot set properties of (null|undefined) \(setting '([^']+)'\)/,
    traducir: ([, valor, propiedad]) => `Intentas asignar «${propiedad}» a ${valor}. Revisa que el elemento exista.`,
  },
  {
    patron: /Identifier '([^']+)' has already been declared/,
    traducir: ([, nombre]) => `«${nombre}» está declarado dos veces.`,
  },
  {
    patron: /Assignment to constant variable/,
    traducir: () => 'Intentas reasignar una constante. Usa let si de verdad necesitas reasignarla.',
  },
  {
    patron: /Unexpected end of input/,
    traducir: () => 'El código termina antes de tiempo. ¿Falta cerrar una llave, un paréntesis o una comilla?',
  },
  {
    patron: /Unexpected token '?([^']+)'?/,
    traducir: ([, simbolo]) => `Símbolo inesperado «${simbolo}». Revisa la sintaxis cerca de ahí.`,
  },
];

/** Devuelve el mensaje en español si lo reconoce; si no, el original sin el prefijo «Uncaught». */
export function traducirError(mensaje) {
  const limpio = String(mensaje).replace(/^Uncaught\s+/, '');
  const traduccion = TRADUCCIONES_ERROR.find(({ patron }) => patron.test(limpio));
  if (!traduccion) return limpio;
  return traduccion.traducir(limpio.match(traduccion.patron));
}

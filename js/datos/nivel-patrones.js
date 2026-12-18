// Nivel 10: patrones de diseño en JavaScript (Observer, Strategy y Módulo/Factory).

export const nivelPatrones = {
  id: 'patrones',
  titulo: 'Patrones de diseño',
  descripcion: 'Observer, Strategy y Módulo con estado privado: cómo organizar código que crece sin enredarse.',
  chuleta: [
    { codigo: 'const oyentes = new Map()', explicacion: 'Asocia cada nombre de evento con su conjunto de funciones.' },
    { codigo: 'oyentes.get(evento)?.forEach((fn) => fn(datos))', explicacion: 'Llama a cada suscriptor; ?. evita fallar si no hay ninguno.' },
    { codigo: 'return () => conjunto.delete(fn)', explicacion: 'Devolver una función para cancelar es un patrón muy usado.' },
    { codigo: 'const estrategias = { nombre: (a, b) => … }', explicacion: 'Strategy: algoritmos intercambiables en un objeto, sin switch.' },
    { codigo: 'Object.hasOwn(objeto, clave)', explicacion: 'Comprueba claves propias (ignora toString y compañía).' },
    { codigo: '[...lista].sort(comparar)', explicacion: 'Ordena una copia: sort muta el array original.' },
    { codigo: 'return Object.freeze({ agregar, total })', explicacion: 'Módulo: expone solo lo público y lo congela.' },
  ],
  sugerencias: [
    { texto: 'new Map', detalle: 'mapa clave → valor' },
    { texto: 'new Set', detalle: 'conjunto sin repetidos' },
    { texto: 'localeCompare', detalle: "(otro, 'es')" },
    { texto: 'emit', detalle: '(evento, datos)' },
    { texto: 'estrategias', detalle: 'objeto de comparadores' },
    { texto: 'lineasInternas', detalle: 'estado privado' },
    { texto: 'Error', detalle: "new Error('mensaje')" },
  ],
  ejercicios: [
    {
      id: 'observer',
      titulo: 'Observer: un emisor de eventos',
      enunciado: [
        'El patrón Observer (o Pub/Sub) separa quién avisa de quién reacciona. Crea la fábrica `crearEmisor()`, que devuelve un objeto con:',
        '`on(evento, fn)`: suscribe `fn` al evento y devuelve una función que, al llamarla, cancela esa suscripción.',
        '`emit(evento, datos)`: llama a todas las funciones suscritas a ese evento con `datos`. Si no hay ninguna, no pasa nada.',
        'Debajo tienes un ejemplo que conecta un contador al botón: cuando tu emisor funcione, lo verás en la vista previa.',
      ],
      html: `
<div class="demo">
  <button type="button" id="me-gusta">👍 Me gusta</button>
  <p>Me gusta: <output id="total">0</output></p>
  <p id="ultimo" aria-live="polite"></p>
</div>`,
      css: `
  .demo { display: grid; gap: 0.5rem; justify-items: start; }
  .demo p { margin: 0; }
  output { font-weight: 700; color: #ff6363; }
`,
      codigoInicial: `function crearEmisor() {
  // Oyentes por evento, por ejemplo: 'me-gusta' → Set { fn1, fn2 }
  const oyentes = new Map();

  return {
    on(evento, fn) {
      // tu código
    },
    emit(evento, datos) {
      // tu código
    },
  };
}

// Ejemplo de uso: no necesitas tocarlo.
const emisor = crearEmisor();
let total = 0;

emisor.on('me-gusta', () => {
  total += 1;
  document.querySelector('#total').textContent = String(total);
});

emisor.on('me-gusta', ({ hora }) => {
  document.querySelector('#ultimo').textContent = \`Último: \${hora}\`;
});

document.querySelector('#me-gusta').addEventListener('click', () => {
  emisor.emit('me-gusta', { hora: new Date().toLocaleTimeString('es-ES') });
});
`,
      pistas: [
        'En `on`, crea el conjunto si no existe: `if (!oyentes.has(evento)) oyentes.set(evento, new Set());` y añade `fn`.',
        'Para cancelar, devuelve una función: `return () => oyentes.get(evento).delete(fn);`',
        'En `emit`, el encadenamiento opcional evita errores si nadie escucha: `oyentes.get(evento)?.forEach((fn) => fn(datos));`',
      ],
      solucion: `function crearEmisor() {
  const oyentes = new Map();

  return {
    on(evento, fn) {
      if (!oyentes.has(evento)) oyentes.set(evento, new Set());
      oyentes.get(evento).add(fn);
      return () => oyentes.get(evento).delete(fn);
    },
    emit(evento, datos) {
      oyentes.get(evento)?.forEach((fn) => fn(datos));
    },
  };
}

const emisor = crearEmisor();
let total = 0;

emisor.on('me-gusta', () => {
  total += 1;
  document.querySelector('#total').textContent = String(total);
});

emisor.on('me-gusta', ({ hora }) => {
  document.querySelector('#ultimo').textContent = \`Último: \${hora}\`;
});

document.querySelector('#me-gusta').addEventListener('click', () => {
  emisor.emit('me-gusta', { hora: new Date().toLocaleTimeString('es-ES') });
});
`,
      pruebas: [
        {
          descripcion: '`crearEmisor()` devuelve un objeto con `on` y `emit`',
          codigo: `
            const emisorPrueba = crearEmisor();
            afirmar(typeof emisorPrueba.on === 'function' && typeof emisorPrueba.emit === 'function', 'Faltan los métodos on y emit.');
          `,
        },
        {
          descripcion: '`emit` avisa a todos los suscriptores con los datos',
          codigo: `
            const emisorPrueba = crearEmisor();
            const recibidos = [];
            emisorPrueba.on('x', (dato) => recibidos.push('a' + dato));
            emisorPrueba.on('x', (dato) => recibidos.push('b' + dato));
            emisorPrueba.emit('x', 1);
            afirmar(iguales(recibidos, ['a1', 'b1']), 'Los suscriptores recibieron: ' + JSON.stringify(recibidos));
          `,
        },
        {
          descripcion: 'Cada evento solo avisa a sus suscriptores',
          codigo: `
            const emisorPrueba = crearEmisor();
            let llamadas = 0;
            emisorPrueba.on('x', () => { llamadas += 1; });
            emisorPrueba.emit('y', 1);
            afirmar(llamadas === 0, 'Emitir "y" no debería avisar a quien escucha "x".');
          `,
        },
        {
          descripcion: '`emit` sin suscriptores no lanza errores',
          codigo: `
            crearEmisor().emit('nadie-escucha', {});
          `,
        },
        {
          descripcion: 'La función que devuelve `on` cancela la suscripción',
          codigo: `
            const emisorPrueba = crearEmisor();
            let llamadas = 0;
            const cancelar = emisorPrueba.on('x', () => { llamadas += 1; });
            afirmar(typeof cancelar === 'function', 'on() debería devolver una función para cancelar.');
            emisorPrueba.emit('x');
            cancelar();
            emisorPrueba.emit('x');
            afirmar(llamadas === 1, 'Tras cancelar, se llamó ' + llamadas + ' veces en total; esperaba 1.');
          `,
        },
        {
          descripcion: 'El ejemplo funciona: el botón suma «Me gusta»',
          codigo: `
            pulsar($('#me-gusta'));
            pulsar($('#me-gusta'));
            afirmar($('#total').textContent === '2', 'Tras dos clics el contador muestra ' + $('#total').textContent + '.');
          `,
        },
      ],
    },
    {
      id: 'strategy',
      titulo: 'Strategy: ordenar con estrategias',
      enunciado: [
        'El patrón Strategy guarda algoritmos intercambiables bajo un nombre, en lugar de una cadena de `if` o un `switch`.',
        "Completa `estrategias` con tres comparadores: `'precio-asc'`, `'precio-desc'` y `nombre` (alfabético en español, con `localeCompare`).",
        'Escribe `ordenar(lista, criterio)`: devuelve una copia ordenada, sin modificar `lista`, y lanza un `Error` claro si el criterio no existe.',
        'El selector de la vista previa ya usa tu código para reordenar la lista.',
      ],
      html: `
<label for="orden">Ordenar por</label>
<select id="orden">
  <option value="precio-asc">Precio: de menor a mayor</option>
  <option value="precio-desc">Precio: de mayor a menor</option>
  <option value="nombre">Nombre</option>
</select>
<ul id="lista-productos" class="lista"></ul>`,
      css: `
  .lista { display: grid; gap: 0.375rem; max-width: 22rem; margin: 0.75rem 0 0; padding: 0; list-style: none; }
  .lista li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #1b1c1e; }
`,
      codigoInicial: `const productos = [
  { nombre: 'Zapatillas', precio: 89.9 },
  { nombre: 'Calcetines', precio: 9.5 },
  { nombre: 'Ábaco', precio: 15 },
  { nombre: 'Mochila', precio: 45 },
];

const estrategias = {
  // 'precio-asc': (a, b) => ...,
};

function ordenar(lista, criterio) {
  // tu código
}

// Pinta la lista con el orden elegido (funcionará cuando ordenar esté lista).
const selectorOrden = document.querySelector('#orden');
const listaProductos = document.querySelector('#lista-productos');

function pintar() {
  try {
    const items = ordenar(productos, selectorOrden.value).map(({ nombre, precio }) => {
      const item = document.createElement('li');
      item.textContent = \`\${nombre} · \${precio} €\`;
      return item;
    });
    listaProductos.replaceChildren(...items);
  } catch (error) {
    listaProductos.textContent = \`No se pudo ordenar: \${error.message}\`;
  }
}

selectorOrden.addEventListener('change', pintar);
pintar();
`,
      pistas: [
        "Un comparador devuelve un número: negativo si `a` va antes. Para precio ascendente: `'precio-asc': (a, b) => a.precio - b.precio`.",
        "Para el nombre: `(a, b) => a.nombre.localeCompare(b.nombre, 'es')`. Con `<` normal, «Ábaco» quedaría al final.",
        "En `ordenar`: `if (!Object.hasOwn(estrategias, criterio)) throw new Error(...)` y luego `return [...lista].sort(estrategias[criterio]);`",
      ],
      solucion: `const productos = [
  { nombre: 'Zapatillas', precio: 89.9 },
  { nombre: 'Calcetines', precio: 9.5 },
  { nombre: 'Ábaco', precio: 15 },
  { nombre: 'Mochila', precio: 45 },
];

const estrategias = {
  'precio-asc': (a, b) => a.precio - b.precio,
  'precio-desc': (a, b) => b.precio - a.precio,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
};

function ordenar(lista, criterio) {
  if (!Object.hasOwn(estrategias, criterio)) {
    throw new Error(\`Criterio desconocido: \${criterio}\`);
  }
  return [...lista].sort(estrategias[criterio]);
}

const selectorOrden = document.querySelector('#orden');
const listaProductos = document.querySelector('#lista-productos');

function pintar() {
  try {
    const items = ordenar(productos, selectorOrden.value).map(({ nombre, precio }) => {
      const item = document.createElement('li');
      item.textContent = \`\${nombre} · \${precio} €\`;
      return item;
    });
    listaProductos.replaceChildren(...items);
  } catch (error) {
    listaProductos.textContent = \`No se pudo ordenar: \${error.message}\`;
  }
}

selectorOrden.addEventListener('change', pintar);
pintar();
`,
      pruebas: [
        {
          descripcion: "`'precio-asc'` ordena de menor a mayor precio",
          codigo: `
            const nombres = ordenar(productos, 'precio-asc').map((p) => p.nombre);
            afirmar(iguales(nombres, ['Calcetines', 'Ábaco', 'Mochila', 'Zapatillas']), 'Obtengo: ' + nombres.join(', '));
          `,
        },
        {
          descripcion: "`'precio-desc'` ordena de mayor a menor precio",
          codigo: `
            const nombres = ordenar(productos, 'precio-desc').map((p) => p.nombre);
            afirmar(iguales(nombres, ['Zapatillas', 'Mochila', 'Ábaco', 'Calcetines']), 'Obtengo: ' + nombres.join(', '));
          `,
        },
        {
          descripcion: '`nombre` ordena en español: «Ábaco» va primero',
          codigo: `
            const nombres = ordenar(productos, 'nombre').map((p) => p.nombre);
            afirmar(iguales(nombres, ['Ábaco', 'Calcetines', 'Mochila', 'Zapatillas']), 'Obtengo: ' + nombres.join(', ') + '. ¿Usas localeCompare?');
          `,
        },
        {
          descripcion: '`ordenar` no modifica la lista original',
          codigo: `
            const antes = productos.map((p) => p.nombre).join();
            ordenar(productos, 'nombre');
            afirmar(productos.map((p) => p.nombre).join() === antes, 'sort() muta el array: ordena una copia con [...lista].');
          `,
        },
        {
          descripcion: 'Un criterio desconocido lanza un `Error` (también `toString`)',
          codigo: `
            const lanzaError = (criterio) => {
              try {
                ordenar(productos, criterio);
                return false;
              } catch (error) {
                return error instanceof Error;
              }
            };
            afirmar(lanzaError('color'), 'ordenar(productos, "color") debería lanzar un Error.');
            afirmar(lanzaError('toString'), '"toString" existe en todos los objetos: comprueba la clave con Object.hasOwn.');
          `,
        },
        {
          descripcion: 'El selector reordena la lista de la vista previa',
          codigo: `
            elegir($('#orden'), 'precio-desc');
            const primero = textosVisibles('#lista-productos li')[0] ?? '';
            afirmar(primero.startsWith('Zapatillas'), 'Con «mayor a menor» la primera fila es «' + primero + '».');
          `,
        },
      ],
    },
    {
      id: 'modulo',
      titulo: 'Módulo con estado privado: un carrito',
      enunciado: [
        'Con un closure puedes tener estado privado que nadie de fuera puede romper. Escribe la fábrica `crearCarrito()`, que devuelve un objeto congelado con:',
        '`agregar(producto, cantidad = 1)`: añade unidades y, si el producto ya está, las acumula. Lanza un `Error` si la cantidad no es un entero positivo.',
        '`total()`: el importe total, redondeado a 2 decimales.',
        '`lineas()`: una copia de las líneas `{ nombre, precio, cantidad }`, para que nadie cambie el estado desde fuera.',
        'Este ejercicio no tiene interfaz: experimenta con `console.log` y mira la Consola.',
      ],
      html: '<p>Este ejercicio se comprueba con pruebas. Usa <code>console.log</code> y mira la Consola.</p>',
      css: '',
      codigoInicial: `function crearCarrito() {
  // Estado privado: solo las funciones de aquí dentro pueden verlo.
  const lineasInternas = [];

  return {
    // agregar(producto, cantidad = 1) { ... },
    // total() { ... },
    // lineas() { ... },
  };
}

// Prueba tu módulo aquí y mira la Consola.
const carrito = crearCarrito();
console.log(carrito);
`,
      pistas: [
        'Declara las funciones dentro de `crearCarrito` y devuelve `Object.freeze({ agregar, total, lineas })`.',
        'Valida primero con retorno temprano: `if (!Number.isInteger(cantidad) || cantidad <= 0) throw new Error(...)`. Luego busca la línea con `find` y suma o haz `push`.',
        'Para `total`, usa `reduce` y `Number(suma.toFixed(2))` (0.1 + 0.2 no da 0.3 exacto). Para `lineas`, devuelve copias: `lineasInternas.map((linea) => ({ ...linea }))`.',
      ],
      solucion: `const DECIMALES_PRECIO = 2;

function crearCarrito() {
  const lineasInternas = [];

  function agregar(producto, cantidad = 1) {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero positivo.');
    }
    const existente = lineasInternas.find((linea) => linea.nombre === producto.nombre);
    if (existente) {
      existente.cantidad += cantidad;
      return;
    }
    lineasInternas.push({ nombre: producto.nombre, precio: producto.precio, cantidad });
  }

  function total() {
    const suma = lineasInternas.reduce((acumulado, linea) => acumulado + linea.precio * linea.cantidad, 0);
    return Number(suma.toFixed(DECIMALES_PRECIO));
  }

  function lineas() {
    return lineasInternas.map((linea) => ({ ...linea }));
  }

  return Object.freeze({ agregar, total, lineas });
}

const carrito = crearCarrito();
carrito.agregar({ nombre: 'Café', precio: 1.2 }, 2);
console.log(carrito.lineas(), carrito.total());
`,
      pruebas: [
        {
          descripcion: '`agregar` y `total` calculan el importe (redondeado a 2 decimales)',
          codigo: `
            const carritoPrueba = crearCarrito();
            carritoPrueba.agregar({ nombre: 'Café', precio: 1.2 }, 2);
            carritoPrueba.agregar({ nombre: 'Té', precio: 0.9 });
            const total = carritoPrueba.total();
            afirmar(total === 3.3, 'total() devuelve ' + total + '; esperaba 3.3.');
          `,
        },
        {
          descripcion: 'Agregar un producto repetido acumula la cantidad',
          codigo: `
            const carritoPrueba = crearCarrito();
            const cafe = { nombre: 'Café', precio: 1.2 };
            carritoPrueba.agregar(cafe);
            carritoPrueba.agregar(cafe, 3);
            const lineas = carritoPrueba.lineas();
            afirmar(lineas.length === 1, 'Hay ' + lineas.length + ' líneas; esperaba 1.');
            afirmar(lineas[0].cantidad === 4, 'La cantidad es ' + lineas[0].cantidad + '; esperaba 4.');
          `,
        },
        {
          descripcion: 'Cantidades no válidas lanzan un `Error`',
          codigo: `
            const carritoPrueba = crearCarrito();
            [0, -1, 1.5, '2'].forEach((cantidad) => {
              let lanzo = false;
              try {
                carritoPrueba.agregar({ nombre: 'Té', precio: 0.9 }, cantidad);
              } catch (error) {
                lanzo = error instanceof Error;
              }
              afirmar(lanzo, 'agregar con cantidad ' + JSON.stringify(cantidad) + ' debería lanzar un Error.');
            });
          `,
        },
        {
          descripcion: '`lineas()` devuelve una copia que no altera el carrito',
          codigo: `
            const carritoPrueba = crearCarrito();
            carritoPrueba.agregar({ nombre: 'Café', precio: 1.2 });
            const copia = carritoPrueba.lineas();
            copia.push({ nombre: 'Intruso', precio: 1, cantidad: 1 });
            copia[0].cantidad = 99;
            const reales = carritoPrueba.lineas();
            afirmar(reales.length === 1 && reales[0].cantidad === 1, 'Cambiar lo que devuelve lineas() ha modificado el carrito.');
          `,
        },
        {
          descripcion: 'Solo expone `agregar`, `total` y `lineas`, y está congelado',
          codigo: `
            const carritoPrueba = crearCarrito();
            const claves = Object.keys(carritoPrueba).sort().join(', ');
            afirmar(claves === 'agregar, lineas, total', 'El carrito expone: ' + claves + '.');
            afirmar(Object.isFrozen(carritoPrueba), 'Devuelve el objeto con Object.freeze.');
          `,
        },
        {
          descripcion: 'Dos carritos no comparten estado',
          codigo: `
            const a = crearCarrito();
            const b = crearCarrito();
            a.agregar({ nombre: 'Café', precio: 1.2 });
            afirmar(b.lineas().length === 0, 'Lo añadido a un carrito aparece en otro: el estado debe crearse dentro de crearCarrito.');
          `,
        },
      ],
    },
  ],
};

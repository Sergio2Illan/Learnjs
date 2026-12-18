// Nivel 5: analíticas propias: registrar eventos y calcular métricas.

const EVENTOS_SEMANA = `const eventos = [
  { nombre: 'vista', datos: { pagina: 'inicio' } },
  { nombre: 'vista', datos: { pagina: 'producto' } },
  { nombre: 'clic', datos: { id: 'anadir-carrito' } },
  { nombre: 'vista', datos: { pagina: 'producto' } },
  { nombre: 'compra', datos: { total: 89.9 } },
  { nombre: 'vista', datos: { pagina: 'inicio' } },
  { nombre: 'clic', datos: { id: 'favorito' } },
  { nombre: 'vista', datos: { pagina: 'carrito' } },
  { nombre: 'vista', datos: { pagina: 'producto' } },
  { nombre: 'compra', datos: { total: 45 } },
  { nombre: 'vista', datos: { pagina: 'inicio' } },
];`;

export const nivelAnaliticas = {
  id: 'analiticas',
  titulo: 'Analíticas',
  descripcion: 'Tu propio sistema de analíticas: registra eventos de uso y conviértelos en métricas con reduce.',
  chuleta: [
    { codigo: 'eventos.push({ nombre, datos, fecha: Date.now() })', explicacion: 'Guarda un evento con la fecha en milisegundos.' },
    { codigo: 'function registrar(nombre, datos = {})', explicacion: 'Parámetro por defecto: si no llega, vale {}.' },
    { codigo: "evento.target.closest('[data-analitica]')", explicacion: 'Encuentra el elemento medido aunque se pulse un hijo.' },
    { codigo: 'lista.reduce((acc, x) => ({ ...acc, [x.nombre]: (acc[x.nombre] ?? 0) + 1 }), {})', explicacion: 'Cuenta elementos por clave sin mutar nada.' },
    { codigo: 'Number(valor.toFixed(1))', explicacion: 'Redondea a 1 decimal y vuelve a número.' },
    { codigo: 'Object.entries(conteo).map(([clave, valor]) => …)', explicacion: 'Recorre un objeto como pares clave/valor.' },
  ],
  sugerencias: [
    { texto: 'registrar', detalle: '(nombre, datos)' },
    { texto: 'eventos', detalle: 'array de eventos' },
    { texto: 'analitica', detalle: 'dataset.analitica' },
    { texto: 'data-analitica', detalle: 'atributo' },
    { texto: 'contarPorNombre', detalle: '(lista) → objeto' },
    { texto: 'tasaConversion', detalle: '(lista) → número' },
  ],
  ejercicios: [
    {
      id: 'registrar-eventos',
      titulo: 'Registrar eventos de uso',
      enunciado: [
        'Vas a construir un mini sistema de analíticas. Los eventos se guardan en el array `eventos`.',
        'Completa `registrar(nombre, datos)`: añade a `eventos` un objeto `{ nombre, datos, fecha }`, donde `fecha` es `Date.now()` y `datos` vale `{}` si no se pasa.',
        "Con un único listener en `document`, registra `'clic'` con `{ id }` cada vez que se pulse un elemento con `data-analitica` (el `id` es el valor del atributo). Los elementos sin el atributo no se registran.",
        'Añade un `console.log` en `registrar` y pulsa los botones de la vista previa: verás los eventos en la Consola.',
      ],
      html: `
<article class="tienda">
  <h2>Zapatillas Trail</h2>
  <p>89,90 €</p>
  <div class="tienda__acciones">
    <button type="button" data-analitica="anadir-carrito">Añadir al carrito</button>
    <button type="button" data-analitica="favorito">Guardar en favoritos</button>
    <button type="button" data-analitica="comprar"><span>Comprar ya</span></button>
    <button type="button" id="sin-medir">Botón sin medir</button>
  </div>
</article>`,
      css: `
  .tienda { max-width: 26rem; padding: 1rem 1.25rem; border-radius: 0.75rem; background: #07080a; box-shadow: 0 0 0 1px #2f3031; }
  .tienda h2 { margin: 0 0 0.25rem; font-size: 1.125rem; }
  .tienda__acciones { display: flex; flex-wrap: wrap; gap: 0.5rem; }
`,
      codigoInicial: `const eventos = [];

// Guarda un evento con su nombre, sus datos y la fecha.
function registrar(nombre, datos) {
  // tu código
}

// Registra los clics en elementos con data-analitica.
`,
      pistas: [
        'Usa un parámetro por defecto: `function registrar(nombre, datos = {})` y dentro `eventos.push({ nombre, datos, fecha: Date.now() });`',
        "Escucha en `document`: `document.addEventListener('click', (evento) => { ... })`.",
        "Busca el elemento medido con `evento.target.closest('[data-analitica]')`; si no hay, `return`. Si lo hay: `registrar('clic', { id: elemento.dataset.analitica });`",
      ],
      solucion: `const eventos = [];

function registrar(nombre, datos = {}) {
  const evento = { nombre, datos, fecha: Date.now() };
  eventos.push(evento);
  console.log('Evento registrado:', evento);
  return evento;
}

document.addEventListener('click', (evento) => {
  const elemento = evento.target.closest('[data-analitica]');
  if (!elemento) return;
  registrar('clic', { id: elemento.dataset.analitica });
});
`,
      pruebas: [
        {
          descripcion: '`registrar` añade un evento con `nombre`, `datos` y `fecha`',
          codigo: `
            registrar('vista', { pagina: 'inicio' });
            const ultimo = eventos.at(-1);
            afirmar(ultimo && ultimo.nombre === 'vista', 'El último evento debería llamarse "vista".');
            afirmar(ultimo.datos && ultimo.datos.pagina === 'inicio', 'El evento debería guardar sus datos.');
            afirmar(typeof ultimo.fecha === 'number' && Math.abs(Date.now() - ultimo.fecha) < 2000, 'fecha debería ser Date.now().');
          `,
        },
        {
          descripcion: '`datos` vale `{}` si no se pasa',
          codigo: `
            registrar('salida');
            afirmar(iguales(eventos.at(-1).datos, {}), 'Sin segundo argumento, datos debería ser {}.');
          `,
        },
        {
          descripcion: 'Un clic en un elemento con `data-analitica` registra `clic` con su `id`',
          codigo: `
            const antes = eventos.length;
            pulsar($('[data-analitica="favorito"]'));
            afirmar(eventos.length === antes + 1, 'El clic no añadió ningún evento.');
            const ultimo = eventos.at(-1);
            afirmar(ultimo.nombre === 'clic' && ultimo.datos.id === 'favorito', 'Esperaba { nombre: "clic", datos: { id: "favorito" } }.');
          `,
        },
        {
          descripcion: 'Los elementos sin `data-analitica` no se registran',
          codigo: `
            const antes = eventos.length;
            pulsar($('#sin-medir'));
            pulsar($('h2'));
            afirmar(eventos.length === antes, 'Se registraron clics en elementos sin data-analitica.');
          `,
        },
        {
          descripcion: 'Funciona aunque se pulse un hijo del elemento medido',
          codigo: `
            pulsar($('[data-analitica="comprar"] span'));
            const ultimo = eventos.at(-1);
            afirmar(ultimo && ultimo.datos.id === 'comprar', 'Al pulsar el <span> dentro del botón no se registró "comprar". ¿Usas closest()?');
          `,
        },
      ],
    },
    {
      id: 'metricas',
      titulo: 'Calcular y pintar métricas',
      enunciado: [
        'Tienes el array `eventos` con los datos de una semana. Escribe funciones puras (que no tocan el DOM ni modifican el array):',
        '`contarPorNombre(lista)` devuelve cuántos eventos hay de cada nombre, por ejemplo `{ vista: 7, clic: 2, compra: 2 }`. Usa `reduce`.',
        '`tasaConversion(lista)` devuelve el porcentaje de `compra` respecto a `vista`, redondeado a 1 decimal y como número. Si no hay vistas, devuelve `0`.',
        'Por último, `pintarMetricas()` rellena `#metricas` con un `<li>` por nombre con el texto `nombre: cantidad`, y `#conversion` con `Conversión: X %`.',
      ],
      html: `
<section class="panel" aria-labelledby="titulo-metricas">
  <h2 id="titulo-metricas">Resumen de la semana</h2>
  <ul id="metricas" class="panel__lista"></ul>
  <p id="conversion" class="panel__conversion"></p>
</section>`,
      css: `
  .panel { max-width: 24rem; padding: 1rem 1.25rem; border-radius: 0.75rem; background: #07080a; box-shadow: 0 0 0 1px #2f3031; }
  .panel h2 { margin: 0 0 0.75rem; font-size: 1.125rem; }
  .panel__lista { display: grid; gap: 0.25rem; margin: 0 0 0.75rem; padding: 0; list-style: none; font-family: ui-monospace, monospace; }
  .panel__conversion { margin: 0; color: #59d499; font-weight: 600; }
`,
      codigoInicial: `${EVENTOS_SEMANA}

// Ejemplo: { vista: 7, clic: 2, compra: 2 }
function contarPorNombre(lista) {
  // usa reduce
}

// compras / vistas * 100, con 1 decimal
function tasaConversion(lista) {
  // tu código
}

function pintarMetricas() {
  // rellena #metricas y #conversion
}

pintarMetricas();
`,
      pistas: [
        'Empieza con `lista.reduce((conteo, evento) => { ... }, {})`. El valor inicial `{}` es el objeto que vas rellenando.',
        'Para no mutar, devuelve un objeto nuevo: `({ ...conteo, [nombre]: (conteo[nombre] ?? 0) + 1 })`. En `tasaConversion`, reutiliza `contarPorNombre` y desestructura `{ vista = 0, compra = 0 }`.',
        'Para pintar: `Object.entries(contarPorNombre(eventos)).map(([nombre, cantidad]) => ...)` creando `<li>` con `textContent`, y `replaceChildren(...items)`.',
      ],
      solucion: `${EVENTOS_SEMANA}

const DECIMALES = 1;

function contarPorNombre(lista) {
  return lista.reduce((conteo, { nombre }) => ({
    ...conteo,
    [nombre]: (conteo[nombre] ?? 0) + 1,
  }), {});
}

function tasaConversion(lista) {
  const { vista = 0, compra = 0 } = contarPorNombre(lista);
  if (vista === 0) return 0;
  return Number(((compra / vista) * 100).toFixed(DECIMALES));
}

function pintarMetricas() {
  const items = Object.entries(contarPorNombre(eventos)).map(([nombre, cantidad]) => {
    const item = document.createElement('li');
    item.textContent = \`\${nombre}: \${cantidad}\`;
    return item;
  });
  document.querySelector('#metricas').replaceChildren(...items);
  document.querySelector('#conversion').textContent = \`Conversión: \${tasaConversion(eventos)} %\`;
}

pintarMetricas();
`,
      pruebas: [
        {
          descripcion: '`contarPorNombre` cuenta los eventos de cada tipo',
          codigo: `
            const resultado = contarPorNombre(eventos);
            afirmar(iguales(resultado, { vista: 7, clic: 2, compra: 2 }), 'Obtengo ' + JSON.stringify(resultado) + '.');
          `,
        },
        {
          descripcion: '`contarPorNombre` no modifica el array y funciona con una lista vacía',
          codigo: `
            const copia = JSON.stringify(eventos);
            contarPorNombre(eventos);
            afirmar(JSON.stringify(eventos) === copia, 'contarPorNombre ha modificado el array eventos.');
            afirmar(iguales(contarPorNombre([]), {}), 'Con una lista vacía debería devolver {}.');
          `,
        },
        {
          descripcion: '`tasaConversion` devuelve `28.6` con los datos de la semana',
          codigo: `
            const tasa = tasaConversion(eventos);
            afirmar(tasa === 28.6, 'Obtengo ' + JSON.stringify(tasa) + ' (' + typeof tasa + '). Esperaba el número 28.6.');
          `,
        },
        {
          descripcion: '`tasaConversion` devuelve `0` si no hay vistas',
          codigo: `
            afirmar(tasaConversion([]) === 0, 'Con una lista vacía debería devolver 0.');
            afirmar(tasaConversion([{ nombre: 'compra', datos: {} }]) === 0, 'Sin vistas debería devolver 0, no Infinity.');
          `,
        },
        {
          descripcion: 'Las métricas se pintan en la página',
          codigo: `
            const textos = textosVisibles('#metricas li');
            afirmar(textos.includes('vista: 7') && textos.includes('clic: 2') && textos.includes('compra: 2'), 'En #metricas se ve: ' + (textos.join(' | ') || 'nada'));
            const conversion = $('#conversion').textContent.trim();
            afirmar(conversion === 'Conversión: 28.6 %', 'En #conversion se ve «' + conversion + '».');
          `,
        },
      ],
    },
  ],
};

// Nivel 4: filtros de listas, normalización de texto y debounce.

const HTML_PRODUCTOS = `
  <p id="contador" class="contador" aria-live="polite">6 resultados</p>
  <ul id="productos" class="productos">
    <li data-categoria="fruta">Manzana</li>
    <li data-categoria="fruta">Plátano</li>
    <li data-categoria="verdura">Zanahoria</li>
    <li data-categoria="verdura">Calabacín</li>
    <li data-categoria="lacteo">Yogur natural</li>
    <li data-categoria="lacteo">Queso manchego</li>
  </ul>`;

const HTML_BUSCADOR = `
  <label for="buscar">Buscar producto</label>
  <input id="buscar" type="search" autocomplete="off">`;

const CSS_FILTROS = `
  .catalogo { display: grid; gap: 0.5rem; max-width: 26rem; }
  .contador { margin: 0.5rem 0 0; color: #9c9c9d; font-size: 0.875rem; }
  .productos { display: grid; gap: 0.375rem; margin: 0; padding: 0; list-style: none; }
  .productos li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #1b1c1e; }
`;

const FUNCIONES_TEXTO = `function normalizar(texto) {
  return texto.trim().toLowerCase().normalize('NFD').replace(/\\p{Diacritic}/gu, '');
}

function textoContador(total) {
  if (total === 0) return 'Sin resultados';
  return total === 1 ? '1 resultado' : \`\${total} resultados\`;
}`;

const AYUDANTE_VISIBLES = "const visibles = () => textosVisibles('#productos li');";

export const nivelFiltros = {
  id: 'filtros',
  titulo: 'Filtros',
  descripcion: 'Filtra listas mientras escribes: búsqueda sin tildes, filtros combinados y debounce.',
  chuleta: [
    { codigo: "buscador.addEventListener('input', fn)", explicacion: 'Se dispara con cada cambio del campo, también al pegar o borrar.' },
    { codigo: "texto.normalize('NFD').replace(/\\p{Diacritic}/gu, '')", explicacion: 'Quita tildes: «Plátano» pasa a «Platano».' },
    { codigo: 'producto.hidden = !coincide', explicacion: 'Muestra u oculta según un booleano, sin if.' },
    { codigo: 'producto.dataset.categoria', explicacion: 'Lee el atributo data-categoria.' },
    { codigo: 'clearTimeout(id); id = setTimeout(fn, ms)', explicacion: 'La base de un debounce: cada llamada reinicia la espera.' },
    { codigo: "select.addEventListener('change', fn)", explicacion: 'Un select avisa con change al elegir una opción.' },
  ],
  sugerencias: [
    { texto: 'input', detalle: 'evento al escribir' },
    { texto: 'change', detalle: 'evento del select' },
    { texto: 'normalize', detalle: "('NFD')" },
    { texto: 'debounce', detalle: '(fn, espera)' },
    { texto: 'Diacritic', detalle: '/\\p{Diacritic}/gu' },
    { texto: 'categoria', detalle: 'dataset.categoria' },
  ],
  ejercicios: [
    {
      id: 'filtro-texto',
      titulo: 'Filtrar una lista mientras escribes',
      enunciado: [
        'Al escribir en `#buscar`, muestra solo los productos de `#productos` cuyo nombre contenga el texto, sin distinguir mayúsculas, ignorando los espacios de los lados y las tildes. Oculta el resto con `hidden`.',
        'Actualiza `#contador` con los productos visibles: «1 resultado», «N resultados» o «Sin resultados». Como tiene `aria-live`, los lectores de pantalla anunciarán el cambio.',
      ],
      html: `<div class="catalogo">${HTML_BUSCADOR}${HTML_PRODUCTOS}
</div>`,
      css: CSS_FILTROS,
      codigoInicial: `const buscador = document.querySelector('#buscar');
const productos = [...document.querySelectorAll('#productos li')];
const contador = document.querySelector('#contador');

// Convierte un texto a minúsculas, sin espacios laterales y sin tildes.
function normalizar(texto) {
  return texto; // mejora esta función
}

// Devuelve el texto del contador según cuántos productos se ven.
function textoContador(total) {
  return \`\${total} resultados\`;
}

buscador.addEventListener('input', () => {
  // Filtra los productos y actualiza el contador.
});
`,
      pistas: [
        "En `normalizar`, encadena `.trim().toLowerCase()`. Para las tildes: `.normalize('NFD').replace(/\\p{Diacritic}/gu, '')`.",
        'Dentro del listener: `const consulta = normalizar(buscador.value);` y recorre `productos` con `forEach` asignando `producto.hidden`.',
        'Cuenta los visibles con `productos.filter((producto) => !producto.hidden).length` y pásalo a `textoContador`.',
      ],
      solucion: `const buscador = document.querySelector('#buscar');
const productos = [...document.querySelectorAll('#productos li')];
const contador = document.querySelector('#contador');

${FUNCIONES_TEXTO}

buscador.addEventListener('input', () => {
  const consulta = normalizar(buscador.value);
  productos.forEach((producto) => {
    producto.hidden = !normalizar(producto.textContent).includes(consulta);
  });
  const visibles = productos.filter((producto) => !producto.hidden).length;
  contador.textContent = textoContador(visibles);
});
`,
      pruebas: [
        {
          descripcion: 'Escribir «man» deja solo «Manzana» y «Queso manchego»',
          codigo: `
            ${AYUDANTE_VISIBLES}
            escribir($('#buscar'), 'man');
            afirmar(iguales(visibles(), ['Manzana', 'Queso manchego']), 'Se ven: ' + visibles().join(', '));
          `,
        },
        {
          descripcion: 'No distingue mayúsculas ni espacios de los lados',
          codigo: `
            ${AYUDANTE_VISIBLES}
            escribir($('#buscar'), '  YOGUR ');
            afirmar(iguales(visibles(), ['Yogur natural']), 'Con «  YOGUR » se ven: ' + visibles().join(', '));
          `,
        },
        {
          descripcion: 'Ignora las tildes: «platano» encuentra «Plátano»',
          codigo: `
            ${AYUDANTE_VISIBLES}
            escribir($('#buscar'), 'platano');
            afirmar(iguales(visibles(), ['Plátano']), 'Con «platano» se ven: ' + (visibles().join(', ') || 'nada'));
          `,
        },
        {
          descripcion: 'El contador dice «1 resultado», «N resultados» o «Sin resultados»',
          codigo: `
            const contador = () => $('#contador').textContent.trim();
            escribir($('#buscar'), 'yogur');
            afirmar(contador() === '1 resultado', 'Con 1 visible, el contador dice «' + contador() + '».');
            escribir($('#buscar'), 'zzz');
            afirmar(contador() === 'Sin resultados', 'Sin coincidencias, el contador dice «' + contador() + '».');
            escribir($('#buscar'), 'a');
            afirmar(/^\\d+ resultados$/.test(contador()), 'Con varios, el contador dice «' + contador() + '».');
          `,
        },
        {
          descripcion: 'Al vaciar el buscador vuelven todos los productos',
          codigo: `
            ${AYUDANTE_VISIBLES}
            escribir($('#buscar'), 'man');
            escribir($('#buscar'), '');
            afirmar(visibles().length === 6, 'Con el buscador vacío deberían verse los 6 productos.');
          `,
        },
      ],
    },
    {
      id: 'filtros-combinados',
      titulo: 'Filtros combinados con debounce',
      enunciado: [
        'Añade el filtro por categoría `#categoria`: un producto se ve solo si cumple el texto y la categoría a la vez (`todas` no filtra). El select filtra al momento.',
        'Escribe `debounce(fn, espera)`: devuelve una función que solo llama a `fn` cuando pasan `espera` ms sin volver a llamarla, pasándole los mismos argumentos. Úsala para que el buscador filtre 300 ms después de la última tecla.',
      ],
      html: `<div class="catalogo">${HTML_BUSCADOR}
  <label for="categoria">Categoría</label>
  <select id="categoria">
    <option value="todas">Todas</option>
    <option value="fruta">Fruta</option>
    <option value="verdura">Verdura</option>
    <option value="lacteo">Lácteos</option>
  </select>${HTML_PRODUCTOS}
</div>`,
      css: CSS_FILTROS,
      codigoInicial: `const buscador = document.querySelector('#buscar');
const selectorCategoria = document.querySelector('#categoria');
const productos = [...document.querySelectorAll('#productos li')];
const contador = document.querySelector('#contador');
const ESPERA_BUSQUEDA_MS = 300;

${FUNCIONES_TEXTO}

// Devuelve una función que retrasa fn hasta que pasen \`espera\` ms sin llamadas.
function debounce(fn, espera) {
  // tu código
}

function filtrar() {
  // Combina el texto y la categoría, y actualiza el contador.
}

// Conecta los eventos: input con debounce, change sin él.
`,
      pistas: [
        'El debounce guarda un temporizador en un closure: `let temporizador;` y devuelve `(...argumentos) => { ... }`.',
        'Dentro: `clearTimeout(temporizador); temporizador = setTimeout(() => fn(...argumentos), espera);`',
        "Separa la condición en una función pura `cumpleFiltros(producto, consulta, categoria)` y conecta: `buscador.addEventListener('input', debounce(filtrar, ESPERA_BUSQUEDA_MS));`",
      ],
      solucion: `const buscador = document.querySelector('#buscar');
const selectorCategoria = document.querySelector('#categoria');
const productos = [...document.querySelectorAll('#productos li')];
const contador = document.querySelector('#contador');
const ESPERA_BUSQUEDA_MS = 300;

${FUNCIONES_TEXTO}

function debounce(fn, espera) {
  let temporizador;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => fn(...argumentos), espera);
  };
}

function cumpleFiltros(producto, consulta, categoria) {
  const coincideTexto = normalizar(producto.textContent).includes(consulta);
  const coincideCategoria = categoria === 'todas' || producto.dataset.categoria === categoria;
  return coincideTexto && coincideCategoria;
}

function filtrar() {
  const consulta = normalizar(buscador.value);
  const categoria = selectorCategoria.value;
  productos.forEach((producto) => {
    producto.hidden = !cumpleFiltros(producto, consulta, categoria);
  });
  const visibles = productos.filter((producto) => !producto.hidden).length;
  contador.textContent = textoContador(visibles);
}

buscador.addEventListener('input', debounce(filtrar, ESPERA_BUSQUEDA_MS));
selectorCategoria.addEventListener('change', filtrar);
`,
      pruebas: [
        {
          descripcion: '`debounce` devuelve una función',
          codigo: `
            afirmar(typeof debounce === 'function', 'No encuentro la función debounce.');
            afirmar(typeof debounce(() => {}, 10) === 'function', 'debounce(fn, espera) debe devolver una función.');
          `,
        },
        {
          descripcion: '`debounce` ejecuta una sola vez tras varias llamadas seguidas',
          codigo: `
            let veces = 0;
            const contar = debounce(() => { veces += 1; }, 50);
            contar(); contar(); contar();
            afirmar(veces === 0, 'No debería ejecutarse inmediatamente.');
            await esperar(150);
            afirmar(veces === 1, 'Se ejecutó ' + veces + ' veces; esperaba 1.');
          `,
        },
        {
          descripcion: '`debounce` pasa los argumentos a la función',
          codigo: `
            let recibido;
            const guardar = debounce((valor) => { recibido = valor; }, 20);
            guardar('hola');
            await esperar(80);
            afirmar(recibido === 'hola', 'La función recibió ' + recibido + ' en lugar de "hola".');
          `,
        },
        {
          descripcion: 'El select filtra al momento',
          codigo: `
            ${AYUDANTE_VISIBLES}
            elegir($('#categoria'), 'verdura');
            afirmar(iguales(visibles(), ['Zanahoria', 'Calabacín']), 'Con «verdura» se ven: ' + visibles().join(', '));
          `,
        },
        {
          descripcion: 'El buscador espera unos 300 ms antes de filtrar',
          codigo: `
            ${AYUDANTE_VISIBLES}
            escribir($('#buscar'), 'man');
            await esperar(100);
            afirmar(visibles().length === 6, 'Filtró demasiado pronto: usa debounce con 300 ms.');
            await esperar(350);
            afirmar(iguales(visibles(), ['Manzana', 'Queso manchego']), 'Tras la espera se ven: ' + visibles().join(', '));
          `,
        },
        {
          descripcion: 'Texto y categoría se combinan',
          codigo: `
            ${AYUDANTE_VISIBLES}
            elegir($('#categoria'), 'lacteo');
            escribir($('#buscar'), 'man');
            await esperar(400);
            afirmar(iguales(visibles(), ['Queso manchego']), 'Con «lacteo» y «man» se ven: ' + visibles().join(', '));
            afirmar($('#contador').textContent.trim() === '1 resultado', 'El contador debería decir «1 resultado».');
          `,
        },
      ],
    },
  ],
};

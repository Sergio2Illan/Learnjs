// Nivel 1: atributos data-*: declararlos en HTML, leerlos, escribirlos y usarlos como estado.

const CSS_BASE = `
  .lista { display: grid; gap: 0.375rem; max-width: 28rem; margin: 0; padding: 0; list-style: none; }
  .lista li { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem;
    border-radius: 0.5rem; background: #1b1c1e; }
  .lista li > span:first-child { flex: 1; }
  .nota { margin: 0.75rem 0 0; color: #9c9c9d; font-size: 0.875rem; }
`;

const HTML_PRODUCTOS = `
  <ul id="productos" class="lista">
    <li id="p-teclado" data-nombre="Teclado" data-precio="49.90" data-stock="3" data-categoria="perifericos">Teclado</li>
    <li id="p-monitor" data-nombre="Monitor" data-precio="189" data-stock="0" data-categoria="pantallas">Monitor</li>
    <li id="p-raton" data-nombre="Ratón" data-precio="19.5" data-stock="12" data-categoria="perifericos">Ratón</li>
  </ul>
  <p id="resumen" class="nota" aria-live="polite"></p>`;

const HTML_PEDIDO = `
  <article id="pedido" data-id-pedido="A-1027" data-estado-pago="pendiente" data-descuento="10">
    <p><strong>Pedido A-1027</strong></p>
    <p class="nota">Abre las herramientas del navegador para ver cómo cambian los atributos.</p>
  </article>
  <p>
    <button type="button" id="pagar">Marcar como pagado</button>
    <button type="button" id="quitar-descuento">Quitar descuento</button>
  </p>`;

const crearArticuloCarrito = (id, nombre) => `
    <li data-id="${id}" data-cantidad="1">
      <span>${nombre}</span>
      <button type="button" data-accion="restar" aria-label="Quitar una unidad de ${nombre}">−</button>
      <span class="cantidad">1</span>
      <button type="button" data-accion="sumar" aria-label="Añadir una unidad de ${nombre}">+</button>
      <button type="button" data-accion="borrar">Borrar</button>
    </li>`;

const HTML_CARRITO = `
  <ul id="carrito" class="lista">${crearArticuloCarrito('manzana', 'Manzana')}${crearArticuloCarrito('pera', 'Pera')}
  </ul>`;

const HTML_PANEL = `
  <section id="panel" data-estado="cerrado" data-config='{"titulo":"Ajustes","maximo":3}'>
    <button type="button" id="alternar" aria-expanded="false" aria-controls="contenido-panel">Ajustes</button>
    <div id="contenido-panel" class="nota">Contenido del panel de ajustes.</div>
  </section>
  <ul id="tareas" class="lista">
    <li class="tarea" data-categoria="casa">Poner la lavadora</li>
    <li class="tarea" data-categoria="trabajo">Enviar el informe</li>
    <li class="tarea" data-categoria="casa">Regar las plantas</li>
  </ul>`;

const CSS_PANEL = `${CSS_BASE}
  #panel { margin-bottom: 1rem; }
  #panel[data-estado="cerrado"] #contenido-panel { display: none; }
  #panel[data-estado="abierto"] #alternar { outline: 2px solid #ffb829; }
`;

export const nivelDatos = {
  id: 'datos',
  titulo: 'Atributos data-*',
  descripcion: 'Guarda información en el HTML con data-*, recupérala con dataset y úsala para delegar eventos y guardar estado.',
  chuleta: [
    { codigo: '<li data-precio="49.90">', explicacion: 'Se declara en el HTML: data- seguido de un nombre en minúsculas.' },
    { codigo: 'elemento.dataset.precio', explicacion: 'Lee data-precio. Siempre devuelve texto, o undefined si no existe.' },
    { codigo: "elemento.getAttribute('data-precio')", explicacion: 'Lo mismo con el nombre completo. Devuelve null si no existe.' },
    { codigo: 'Number(elemento.dataset.precio)', explicacion: 'Convierte el texto en número antes de hacer cuentas.' },
    { codigo: 'data-id-pedido → dataset.idPedido', explicacion: 'Los guiones pasan a camelCase al usar dataset.' },
    { codigo: "elemento.dataset.estado = 'pagado'", explicacion: 'Crea o cambia el atributo data-estado.' },
    { codigo: "'descuento' in elemento.dataset", explicacion: 'Comprueba si existe el atributo, aunque esté vacío.' },
    { codigo: 'delete elemento.dataset.descuento', explicacion: 'Borra el atributo data-descuento del HTML.' },
    { codigo: "evento.target.closest('[data-accion]')", explicacion: 'Encuentra el botón con data-accion aunque el clic caiga en un hijo.' },
    { codigo: 'document.querySelectorAll(\'[data-categoria="casa"]\')', explicacion: 'Selecciona elementos por el valor de un atributo data-*.' },
    { codigo: 'JSON.parse(elemento.dataset.config)', explicacion: 'Recupera un objeto guardado como JSON en un atributo.' },
  ],
  sugerencias: [
    { texto: 'dataset', detalle: 'atributos data-*' },
    { texto: 'Number', detalle: '(texto) → número' },
    { texto: 'JSON', detalle: '.parse .stringify' },
    { texto: 'parse', detalle: 'JSON.parse(texto)' },
    { texto: 'idPedido', detalle: 'dataset de data-id-pedido' },
    { texto: 'estadoPago', detalle: 'dataset de data-estado-pago' },
    { texto: 'accion', detalle: 'dataset.accion' },
    { texto: 'cantidad', detalle: 'dataset.cantidad' },
    { texto: 'config', detalle: 'dataset.config' },
  ],
  ejercicios: [
    {
      id: 'leer-datos',
      titulo: 'Declarar y leer atributos',
      enunciado: [
        'Cada producto de `#productos` lleva sus datos en atributos: `data-nombre`, `data-precio`, `data-stock` y `data-categoria`.',
        'Completa `leerProducto(elemento)` para que devuelva un objeto `{ nombre, precio, stock, categoria }`. Ojo: los atributos siempre son texto, así que `precio` y `stock` deben ser números.',
        'Después escribe en `#resumen` el total de unidades en stock de todos los productos, con el formato `15 unidades en stock`.',
      ],
      html: HTML_PRODUCTOS,
      css: CSS_BASE,
      codigoInicial: `const productos = document.querySelectorAll('#productos li');
const resumen = document.querySelector('#resumen');

function leerProducto(elemento) {
  // Lee elemento.dataset y devuelve { nombre, precio, stock, categoria }.
}

// Suma el stock de todos los productos y escríbelo en #resumen.
`,
      pistas: [
        'Prueba en la consola: `console.log(productos[0].dataset)` te enseña todos sus atributos data-*.',
        'Desestructura y convierte: `const { nombre, precio, stock, categoria } = elemento.dataset;` y devuelve `{ nombre, precio: Number(precio), stock: Number(stock), categoria }`.',
        'Para el total: `const total = [...productos].reduce((suma, producto) => suma + leerProducto(producto).stock, 0);` y luego `resumen.textContent = total + \' unidades en stock\';`.',
      ],
      solucion: `const productos = document.querySelectorAll('#productos li');
const resumen = document.querySelector('#resumen');

function leerProducto(elemento) {
  const { nombre, precio, stock, categoria } = elemento.dataset;
  return { nombre, precio: Number(precio), stock: Number(stock), categoria };
}

const total = [...productos].reduce((suma, producto) => suma + leerProducto(producto).stock, 0);
resumen.textContent = \`\${total} unidades en stock\`;
`,
      pruebas: [
        {
          descripcion: '`leerProducto` devuelve todos los datos del teclado',
          codigo: `
            afirmar(typeof leerProducto === 'function', 'No encuentro la función leerProducto.');
            const teclado = leerProducto($('#p-teclado'));
            afirmar(teclado && typeof teclado === 'object', 'leerProducto debería devolver un objeto.');
            afirmar(teclado.nombre === 'Teclado', 'nombre debería ser "Teclado" y es ' + JSON.stringify(teclado.nombre) + '.');
            afirmar(teclado.categoria === 'perifericos', 'categoria debería ser "perifericos" y es ' + JSON.stringify(teclado.categoria) + '.');
          `,
        },
        {
          descripcion: '`precio` y `stock` son números, no texto',
          codigo: `
            const raton = leerProducto($('#p-raton'));
            afirmar(raton.precio === 19.5, 'precio debería ser el número 19.5 y es ' + JSON.stringify(raton.precio) + ' (' + typeof raton.precio + ').');
            afirmar(raton.stock === 12, 'stock debería ser el número 12 y es ' + JSON.stringify(raton.stock) + ' (' + typeof raton.stock + ').');
            afirmar(leerProducto($('#p-monitor')).stock === 0, 'El stock del monitor debería ser el número 0.');
          `,
        },
        {
          descripcion: '`#resumen` muestra «15 unidades en stock»',
          codigo: `
            const texto = $('#resumen').textContent.trim();
            afirmar(texto === '15 unidades en stock', 'El resumen dice ' + JSON.stringify(texto) + '. Esperaba "15 unidades en stock". ¿Has sumado números o has juntado textos?');
          `,
        },
      ],
    },
    {
      id: 'escribir-datos',
      titulo: 'Nombres compuestos, escribir y borrar',
      enunciado: [
        'El pedido `#pedido` tiene `data-id-pedido`, `data-estado-pago` y `data-descuento`. Con `dataset`, los nombres con guiones pasan a camelCase: `data-id-pedido` se lee como `dataset.idPedido`.',
        'Completa `idDelPedido()` para que devuelva el identificador del pedido, y `tieneDescuento()` para que devuelva `true` o `false` según exista el atributo `data-descuento`.',
        'Al pulsar `#pagar`, `data-estado-pago` debe pasar a `"pagado"`. Al pulsar `#quitar-descuento`, el atributo `data-descuento` debe desaparecer del HTML.',
      ],
      html: HTML_PEDIDO,
      css: CSS_BASE,
      codigoInicial: `const pedido = document.querySelector('#pedido');

function idDelPedido() {
  // Devuelve el valor de data-id-pedido.
}

function tieneDescuento() {
  // Devuelve true si existe data-descuento.
}

// Pulsar #pagar: cambia data-estado-pago a "pagado".

// Pulsar #quitar-descuento: borra data-descuento.
`,
      pistas: [
        'Lee con camelCase: `return pedido.dataset.idPedido;`.',
        "Para comprobar si existe: `return 'descuento' in pedido.dataset;`. Para cambiarlo: `pedido.dataset.estadoPago = 'pagado';`.",
        'Para borrar: `delete pedido.dataset.descuento;`. También vale `pedido.removeAttribute(\'data-descuento\')`.',
      ],
      solucion: `const pedido = document.querySelector('#pedido');

function idDelPedido() {
  return pedido.dataset.idPedido;
}

function tieneDescuento() {
  return 'descuento' in pedido.dataset;
}

document.querySelector('#pagar').addEventListener('click', () => {
  pedido.dataset.estadoPago = 'pagado';
});

document.querySelector('#quitar-descuento').addEventListener('click', () => {
  delete pedido.dataset.descuento;
});
`,
      pruebas: [
        {
          descripcion: '`idDelPedido()` devuelve "A-1027"',
          codigo: `
            afirmar(typeof idDelPedido === 'function', 'No encuentro la función idDelPedido.');
            const id = idDelPedido();
            afirmar(id === 'A-1027', 'idDelPedido() devuelve ' + JSON.stringify(id) + '. Recuerda: data-id-pedido se lee como dataset.idPedido.');
          `,
        },
        {
          descripcion: 'Al pulsar «Marcar como pagado», `data-estado-pago` vale "pagado"',
          codigo: `
            pulsar($('#pagar'));
            const estado = $('#pedido').getAttribute('data-estado-pago');
            afirmar(estado === 'pagado', 'data-estado-pago vale ' + JSON.stringify(estado) + '. ¿Has escrito en dataset.estadoPago?');
            afirmar(!$('#pedido').hasAttribute('data-estadoPago') && !$('#pedido').hasAttribute('data-estadopago'), 'Se ha creado un atributo nuevo sin guion. Usa dataset.estadoPago (camelCase).');
          `,
        },
        {
          descripcion: '`tieneDescuento()` es true al principio',
          codigo: `
            afirmar(typeof tieneDescuento === 'function', 'No encuentro la función tieneDescuento.');
            afirmar(tieneDescuento() === true, 'Con data-descuento presente, tieneDescuento() debería devolver true (un booleano).');
          `,
        },
        {
          descripcion: 'Al quitar el descuento, el atributo desaparece y `tieneDescuento()` es false',
          codigo: `
            pulsar($('#quitar-descuento'));
            afirmar(!$('#pedido').hasAttribute('data-descuento'), 'data-descuento sigue en el HTML. Ponerlo a "" no lo borra: usa delete.');
            afirmar(tieneDescuento() === false, 'Sin data-descuento, tieneDescuento() debería devolver false.');
          `,
        },
      ],
    },
    {
      id: 'delegacion-acciones',
      titulo: 'Un solo listener con data-accion',
      enunciado: [
        'Cada artículo del carrito lleva `data-id` y `data-cantidad`, y sus botones dicen qué hacen con `data-accion`: `sumar`, `restar` o `borrar`.',
        'Pon **un único** listener en `#carrito`. Busca el botón pulsado con `closest(\'[data-accion]\')` y su artículo con `closest(\'[data-id]\')`.',
        '`sumar` y `restar` cambian `data-cantidad` y el texto de `.cantidad` (nunca por debajo de 0). `borrar` elimina el artículo. Debe funcionar también con artículos añadidos después.',
      ],
      html: HTML_CARRITO,
      css: CSS_BASE,
      codigoInicial: `const carrito = document.querySelector('#carrito');

carrito.addEventListener('click', (evento) => {
  // 1. Busca el botón con data-accion. Si no hay, sal de la función.
  // 2. Busca su artículo con data-id.
  // 3. Según dataset.accion, suma, resta o borra.
});
`,
      pistas: [
        "Empieza con un retorno temprano: `const boton = evento.target.closest('[data-accion]'); if (!boton) return;`.",
        "Busca el artículo y lee la cantidad: `const articulo = boton.closest('[data-id]'); const cantidad = Number(articulo.dataset.cantidad);`.",
        "Si es borrar: `articulo.remove(); return;`. Si no: `const nueva = boton.dataset.accion === 'sumar' ? cantidad + 1 : Math.max(0, cantidad - 1);` y guarda `nueva` en `articulo.dataset.cantidad` y en el `textContent` de `.cantidad`.",
      ],
      solucion: `const carrito = document.querySelector('#carrito');

carrito.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton) return;

  const articulo = boton.closest('[data-id]');
  if (boton.dataset.accion === 'borrar') {
    articulo.remove();
    return;
  }

  const cantidad = Number(articulo.dataset.cantidad);
  const nueva = boton.dataset.accion === 'sumar' ? cantidad + 1 : Math.max(0, cantidad - 1);
  articulo.dataset.cantidad = nueva;
  articulo.querySelector('.cantidad').textContent = nueva;
});
`,
      pruebas: [
        {
          descripcion: '«+» en la manzana sube su cantidad a 2 y no toca la pera',
          codigo: `
            const manzana = $('[data-id="manzana"]');
            pulsar(manzana.querySelector('[data-accion="sumar"]'));
            afirmar(manzana.dataset.cantidad === '2', 'data-cantidad de la manzana vale ' + JSON.stringify(manzana.dataset.cantidad) + '. Esperaba "2".');
            afirmar(manzana.querySelector('.cantidad').textContent.trim() === '2', 'El texto de .cantidad de la manzana debería ser 2.');
            afirmar($('[data-id="pera"]').dataset.cantidad === '1', 'La pera no debería cambiar.');
          `,
        },
        {
          descripcion: '«−» no baja de 0',
          codigo: `
            const pera = $('[data-id="pera"]');
            const restar = pera.querySelector('[data-accion="restar"]');
            pulsar(restar);
            pulsar(restar);
            afirmar(pera.dataset.cantidad === '0', 'Tras restar dos veces desde 1, data-cantidad debería ser "0" y es ' + JSON.stringify(pera.dataset.cantidad) + '.');
            afirmar(pera.querySelector('.cantidad').textContent.trim() === '0', 'El texto de .cantidad debería ser 0.');
          `,
        },
        {
          descripcion: '«Borrar» elimina solo ese artículo',
          codigo: `
            pulsar($('[data-id="pera"] [data-accion="borrar"]'));
            afirmar(!$('[data-id="pera"]'), 'La pera sigue en el carrito.');
            afirmar($('[data-id="manzana"]'), 'La manzana no debería desaparecer.');
          `,
        },
        {
          descripcion: 'Funciona con artículos añadidos después (delegación)',
          codigo: `
            const kiwi = $('[data-id="manzana"]').cloneNode(true);
            kiwi.dataset.id = 'kiwi';
            $('#carrito').append(kiwi);
            pulsar(kiwi.querySelector('[data-accion="sumar"]'));
            afirmar(kiwi.dataset.cantidad === '2', 'El artículo nuevo no reacciona. Pon el listener en #carrito, no en cada botón.');
          `,
        },
      ],
    },
    {
      id: 'estado-y-json',
      titulo: 'Estado, selectores y JSON',
      enunciado: [
        'El panel `#panel` guarda su estado en `data-estado` (`"abierto"` o `"cerrado"`). El CSS ya oculta el contenido con el selector `[data-estado="cerrado"]`, así que solo tienes que cambiar el atributo.',
        'Al pulsar `#alternar`, cambia `data-estado` y mantén `aria-expanded` del botón a juego (`"true"` si está abierto).',
        'Completa `leerConfig()` para que devuelva el objeto guardado como JSON en `data-config`, y `contarPorCategoria(categoria)` para que cuente las `.tarea` con ese `data-categoria`.',
      ],
      html: HTML_PANEL,
      css: CSS_PANEL,
      codigoInicial: `const panel = document.querySelector('#panel');
const alternar = document.querySelector('#alternar');

// Pulsar #alternar: cambia data-estado y aria-expanded.

function leerConfig() {
  // Devuelve el objeto que hay en data-config.
}

function contarPorCategoria(categoria) {
  // Cuenta las .tarea con data-categoria igual a categoria.
}
`,
      pistas: [
        "Calcula el estado nuevo: `const abierto = panel.dataset.estado === 'abierto';` y luego `panel.dataset.estado = abierto ? 'cerrado' : 'abierto';`.",
        "Para el JSON: `return JSON.parse(panel.dataset.config);`. El número `maximo` vuelve ya como número.",
        "Selecciona por atributo: `document.querySelectorAll('.tarea[data-categoria=\"' + categoria + '\"]').length`.",
      ],
      solucion: `const panel = document.querySelector('#panel');
const alternar = document.querySelector('#alternar');

alternar.addEventListener('click', () => {
  const abierto = panel.dataset.estado === 'abierto';
  panel.dataset.estado = abierto ? 'cerrado' : 'abierto';
  alternar.setAttribute('aria-expanded', String(!abierto));
});

function leerConfig() {
  return JSON.parse(panel.dataset.config);
}

function contarPorCategoria(categoria) {
  return document.querySelectorAll(\`.tarea[data-categoria="\${categoria}"]\`).length;
}
`,
      pruebas: [
        {
          descripcion: 'Al pulsar, el panel se abre y `aria-expanded` vale "true"',
          codigo: `
            pulsar($('#alternar'));
            afirmar($('#panel').dataset.estado === 'abierto', 'data-estado debería ser "abierto" y es ' + JSON.stringify($('#panel').dataset.estado) + '.');
            afirmar($('#alternar').getAttribute('aria-expanded') === 'true', 'aria-expanded debería ser "true" con el panel abierto.');
            afirmar(getComputedStyle($('#contenido-panel')).display !== 'none', 'El contenido sigue oculto.');
          `,
        },
        {
          descripcion: 'Al pulsar otra vez, se cierra',
          codigo: `
            pulsar($('#alternar'));
            pulsar($('#alternar'));
            afirmar($('#panel').dataset.estado === 'cerrado', 'Tras dos clics, data-estado debería volver a "cerrado".');
            afirmar($('#alternar').getAttribute('aria-expanded') === 'false', 'aria-expanded debería volver a "false".');
          `,
        },
        {
          descripcion: '`leerConfig()` devuelve el objeto de `data-config`',
          codigo: `
            afirmar(typeof leerConfig === 'function', 'No encuentro la función leerConfig.');
            const config = leerConfig();
            afirmar(typeof config === 'object' && config !== null, 'leerConfig() devuelve ' + typeof config + '. ¿Has usado JSON.parse?');
            afirmar(iguales(config, { titulo: 'Ajustes', maximo: 3 }), 'Obtengo ' + JSON.stringify(config) + '. Esperaba {"titulo":"Ajustes","maximo":3}.');
          `,
        },
        {
          descripcion: '`contarPorCategoria` cuenta por el valor de `data-categoria`',
          codigo: `
            afirmar(typeof contarPorCategoria === 'function', 'No encuentro la función contarPorCategoria.');
            afirmar(contarPorCategoria('casa') === 2, 'Para "casa" esperaba 2 y obtengo ' + JSON.stringify(contarPorCategoria('casa')) + '.');
            afirmar(contarPorCategoria('trabajo') === 1, 'Para "trabajo" esperaba 1.');
            afirmar(contarPorCategoria('ocio') === 0, 'Para "ocio" esperaba 0.');
          `,
        },
      ],
    },
  ],
};

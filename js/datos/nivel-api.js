// Nivel 9: consumir una API con fetch. El sandbox no tiene red, así que fetch se sustituye por un servidor
// simulado que devuelve objetos Response reales: el código del alumno es el mismo que usaría contra una API de verdad.

const CSS_API = `
  .lista { display: grid; gap: 0.375rem; max-width: 28rem; margin: 0.75rem 0 0; padding: 0; list-style: none; }
  .lista li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #1b1c1e; }
  .lista li:focus-visible { outline: 2px solid #a98bff; outline-offset: 2px; }
  .estado { min-height: 1.5em; margin: 0.75rem 0 0; color: #9c9c9d; }
  input { padding: 0.5rem 0.625rem; border: 1px solid #5a5a5c; border-radius: 0.375rem; background: #111; color: inherit; font: inherit; }
`;

const SERVIDOR_SIMULADO = `
  <script>
    const PRODUCTOS = [
      'Teclado', 'Ratón', 'Monitor', 'Auriculares', 'Webcam', 'Micrófono',
      'Alfombrilla', 'Altavoces', 'Hub USB', 'Soporte para monitor', 'Lámpara LED', 'Silla',
    ].map((nombre, indice) => ({ id: indice + 1, nombre }));
    const LIMITE_POR_DEFECTO = 4;

    const servidor = { retardo: 120, peticiones: [], canceladas: 0, fallarProxima: false };

    const sinTildes = (texto) => texto.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
    const json = (datos, status = 200) =>
      new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json' } });

    function responder(direccion, fallar) {
      if (fallar) return json({ error: 'Error interno' }, 500);
      const url = new URL(direccion, 'https://tienda.test');
      if (url.pathname === '/api/productos') {
        const limite = Number(url.searchParams.get('limite')) || LIMITE_POR_DEFECTO;
        const pagina = Number(url.searchParams.get('pagina')) || 1;
        const inicio = (pagina - 1) * limite;
        return json({
          productos: PRODUCTOS.slice(inicio, inicio + limite),
          pagina,
          totalPaginas: Math.ceil(PRODUCTOS.length / limite),
          total: PRODUCTOS.length,
        });
      }
      if (url.pathname === '/api/buscar') {
        const consulta = sinTildes(url.searchParams.get('q') || '');
        return json(PRODUCTOS.filter((producto) => sinTildes(producto.nombre).includes(consulta)));
      }
      return json({ error: 'No encontrado' }, 404);
    }

    window.fetch = (direccion, opciones = {}) =>
      new Promise((resolver, rechazar) => {
        const { signal } = opciones;
        const cancelar = () => {
          servidor.canceladas += 1;
          rechazar(new DOMException('Petición cancelada', 'AbortError'));
        };
        if (signal && signal.aborted) {
          cancelar();
          return;
        }
        servidor.peticiones.push(String(direccion));
        const fallar = servidor.fallarProxima;
        servidor.fallarProxima = false;
        let terminada = false;
        const temporizador = setTimeout(() => {
          terminada = true;
          resolver(responder(String(direccion), fallar));
        }, servidor.retardo);
        // Abortar una petición ya respondida no cancela nada, como en un navegador real.
        if (signal) signal.addEventListener('abort', () => {
          if (terminada) return;
          clearTimeout(temporizador);
          cancelar();
        });
      });
  </script>`;

// Las pruebas esperan a que ocurra algo en vez de un tiempo fijo: el navegador ralentiza los temporizadores en segundo plano.
const HASTA = 'const hasta = async (condicion) => { for (let intento = 0; intento < 30 && !condicion(); intento += 1) await esperar(100); };';

export const nivelApi = {
  id: 'api',
  titulo: 'Consumir una API',
  descripcion: 'fetch como en un proyecto real: estados de carga y error, reintentar, paginación con «cargar más» y búsquedas que cancelan la petición anterior.',
  chuleta: [
    { codigo: 'const respuesta = await fetch(url)', explicacion: 'Pide la URL. Solo se rechaza si no hay red: un 404 o un 500 llegan como respuesta normal.' },
    { codigo: 'if (!respuesta.ok) throw new Error(…)', explicacion: 'ok es true con los códigos 200–299. Compruébalo siempre.' },
    { codigo: 'const datos = await respuesta.json()', explicacion: 'Lee el cuerpo y lo convierte de JSON a objeto. También devuelve una promesa.' },
    { codigo: "lista.setAttribute('aria-busy', 'true')", explicacion: 'Indica a los lectores de pantalla que la zona se está actualizando.' },
    { codigo: 'lista.append(...elementos)', explicacion: 'Añade al final sin borrar lo que ya había. replaceChildren lo sustituye todo.' },
    { codigo: 'const controlador = new AbortController()', explicacion: 'Permite cancelar una petición: fetch(url, { signal: controlador.signal }).' },
    { codigo: 'controlador.abort()', explicacion: "Cancela la petición: su fetch se rechaza con un error de nombre 'AbortError'." },
    { codigo: 'encodeURIComponent(texto)', explicacion: 'Escapa el texto para meterlo en la URL sin romperla (espacios, &, ?, tildes).' },
  ],
  sugerencias: [
    { texto: 'fetch', detalle: 'await fetch(url)' },
    { texto: 'ok', detalle: 'respuesta.ok' },
    { texto: 'status', detalle: 'respuesta.status' },
    { texto: 'json', detalle: 'await respuesta.json()' },
    { texto: 'aria-busy', detalle: "setAttribute('aria-busy', 'true')" },
    { texto: 'hidden', detalle: 'elemento.hidden = true' },
    { texto: 'append', detalle: 'lista.append(...nodos)' },
    { texto: 'replaceChildren', detalle: 'lista.replaceChildren(...nodos)' },
    { texto: 'AbortController', detalle: 'new AbortController()' },
    { texto: 'signal', detalle: 'controlador.signal' },
    { texto: 'abort', detalle: 'controlador.abort()' },
    { texto: 'AbortError', detalle: "error.name === 'AbortError'" },
    { texto: 'encodeURIComponent', detalle: 'encodeURIComponent(texto)' },
    { texto: 'tabIndex', detalle: 'elemento.tabIndex = -1' },
  ],
  ejercicios: [
    {
      id: 'cargar-lista',
      titulo: 'Cargar, esperar, fallar y reintentar',
      enunciado: [
        'La página simula un servidor. `/api/productos` devuelve `{ productos, pagina, totalPaginas, total }`, y cualquier otra ruta responde con un `404`. Ojo: `fetch` **no** se rechaza con un 404 o un 500; hay que mirar `respuesta.ok`.',
        'Escribe `async function obtenerJSON(url)`: hace el `fetch`, lanza `new Error(\'Error \' + respuesta.status)` si la respuesta no es correcta y, si lo es, devuelve el JSON.',
        'Escribe `async function cargarProductos()`. Mientras carga: `#estado` dice `Cargando…` y `#productos` tiene `aria-busy="true"`. Al terminar bien: un `li` con el nombre de cada producto, `#estado` vacío y `#reintentar` oculto. Si falla: `#estado` dice `No se pudieron cargar los productos.` y `#reintentar` aparece. En los dos casos se quita `aria-busy`.',
        'El botón `#reintentar` vuelve a llamar a `cargarProductos`. La página carga los productos al abrirse.',
      ],
      html: `
  <ul id="productos" class="lista"></ul>
  <p id="estado" class="estado" aria-live="polite"></p>
  <button type="button" id="reintentar" hidden>Reintentar</button>
  ${SERVIDOR_SIMULADO}`,
      css: CSS_API,
      codigoInicial: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');
const reintentar = document.querySelector('#reintentar');

async function obtenerJSON(url) {
  // fetch, comprueba respuesta.ok y devuelve respuesta.json().
}

async function cargarProductos() {
  // Estado de carga, try/catch con obtenerJSON('/api/productos') y limpieza en finally.
}

reintentar.addEventListener('click', cargarProductos);
cargarProductos();
`,
      pistas: [
        "`const respuesta = await fetch(url); if (!respuesta.ok) throw new Error('Error ' + respuesta.status); return respuesta.json();`.",
        "Antes del `try`: `estado.textContent = 'Cargando…'; lista.setAttribute('aria-busy', 'true'); reintentar.hidden = true;`. Dentro: `const { productos } = await obtenerJSON('/api/productos');`.",
        "Pinta con `lista.replaceChildren(...productos.map(crearLi))`, donde `crearLi` crea un `li` con `textContent`. En el `catch`, el mensaje y `reintentar.hidden = false`. En `finally`, `lista.removeAttribute('aria-busy')`.",
      ],
      solucion: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');
const reintentar = document.querySelector('#reintentar');

async function obtenerJSON(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(\`Error \${respuesta.status}\`);
  return respuesta.json();
}

function crearLi(producto) {
  const li = document.createElement('li');
  li.textContent = producto.nombre;
  return li;
}

async function cargarProductos() {
  estado.textContent = 'Cargando…';
  lista.setAttribute('aria-busy', 'true');
  reintentar.hidden = true;
  try {
    const { productos } = await obtenerJSON('/api/productos');
    lista.replaceChildren(...productos.map(crearLi));
    estado.textContent = '';
  } catch {
    estado.textContent = 'No se pudieron cargar los productos.';
    reintentar.hidden = false;
  } finally {
    lista.removeAttribute('aria-busy');
  }
}

reintentar.addEventListener('click', cargarProductos);
cargarProductos();
`,
      pruebas: [
        {
          descripcion: '`obtenerJSON` devuelve los datos de una respuesta correcta',
          codigo: `
            afirmar(typeof obtenerJSON === 'function', 'No encuentro la función obtenerJSON.');
            const datos = await obtenerJSON('/api/productos');
            afirmar(datos && Array.isArray(datos.productos), 'obtenerJSON debería devolver el objeto JSON y obtengo ' + JSON.stringify(datos) + '. ¿Has hecho return respuesta.json()?');
            afirmar(datos.productos.length === 4, 'La primera página debería traer 4 productos.');
          `,
        },
        {
          descripcion: '`obtenerJSON` lanza un error si la respuesta no es ok',
          codigo: `
            let mensaje = null;
            try { await obtenerJSON('/api/no-existe'); } catch (error) { mensaje = error.message; }
            afirmar(mensaje === 'Error 404', 'Con un 404 esperaba el error "Error 404" y obtengo ' + JSON.stringify(mensaje) + '. fetch no se rechaza solo: comprueba respuesta.ok.');
          `,
        },
        {
          descripcion: 'Mientras carga, avisa y marca `aria-busy`',
          codigo: `
            afirmar(typeof cargarProductos === 'function', 'No encuentro la función cargarProductos.');
            const carga = cargarProductos();
            afirmar($('#estado').textContent.trim() === 'Cargando…', '#estado debería decir "Cargando…" mientras espera.');
            afirmar($('#productos').getAttribute('aria-busy') === 'true', '#productos debería tener aria-busy="true" mientras carga.');
            await carga;
            afirmar($('#productos').getAttribute('aria-busy') !== 'true', 'Al terminar, quita aria-busy.');
          `,
        },
        {
          descripcion: 'Al cargar bien, pinta los productos',
          codigo: `
            await cargarProductos();
            const textos = textosVisibles('#productos li');
            afirmar(iguales(textos, ['Teclado', 'Ratón', 'Monitor', 'Auriculares']), 'La lista muestra ' + JSON.stringify(textos) + '.');
            afirmar($('#estado').textContent.trim() === '', '#estado debería quedar vacío.');
            afirmar($('#reintentar').hidden, '#reintentar debería estar oculto si todo fue bien.');
          `,
        },
        {
          descripcion: 'Si el servidor falla, avisa y ofrece reintentar',
          codigo: `
            await esperar(300);
            servidor.fallarProxima = true;
            let rechazada = false;
            await cargarProductos().catch(() => { rechazada = true; });
            afirmar(!rechazada, 'cargarProductos terminó rechazada. Recoge el error con try/catch.');
            afirmar($('#estado').textContent.trim() === 'No se pudieron cargar los productos.', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
            afirmar(!$('#reintentar').hidden, '#reintentar debería aparecer tras un error.');
            afirmar($('#productos').getAttribute('aria-busy') !== 'true', 'Tras el error, quita también aria-busy (finally).');
          `,
        },
        {
          descripcion: '«Reintentar» vuelve a cargar',
          codigo: `
            await esperar(300);
            servidor.fallarProxima = true;
            await cargarProductos();
            pulsar($('#reintentar'));
            ${HASTA}
            await hasta(() => $$('#productos li').length > 0 && $('#productos').getAttribute('aria-busy') !== 'true');
            afirmar(textosVisibles('#productos li').length === 4, 'Tras reintentar, la lista debería tener 4 productos.');
            afirmar($('#reintentar').hidden, 'Tras reintentar con éxito, el botón debería ocultarse.');
          `,
        },
      ],
    },
    {
      id: 'cargar-mas',
      titulo: 'Paginación con «Cargar más»',
      enunciado: [
        '`/api/productos?pagina=N` devuelve 4 productos por página, además de `totalPaginas` y `total`. Ya tienes `obtenerJSON` del ejercicio anterior.',
        'Escribe `async function cargarSiguiente()`: pide la página siguiente y **añade** sus productos al final de `#productos`, sin borrar los anteriores. `#estado` dice `Mostrando 8 de 12`, con los números reales. Al llegar a la última página, oculta `#cargar-mas`.',
        'Si ya hay una carga en marcha, no hagas otra: dos clics rápidos no deben pedir la misma página dos veces.',
        'Pon el foco en el primer producto nuevo (con `tabIndex = -1`), para que quien usa teclado o lector de pantalla siga leyendo desde ahí y no tenga que volver a recorrer toda la lista.',
      ],
      html: `
  <ul id="productos" class="lista"></ul>
  <p id="estado" class="estado" aria-live="polite"></p>
  <button type="button" id="cargar-mas">Cargar más productos</button>
  ${SERVIDOR_SIMULADO}`,
      css: CSS_API,
      codigoInicial: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');
const boton = document.querySelector('#cargar-mas');

let paginaActual = 0;
let cargando = false;

async function obtenerJSON(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(\`Error \${respuesta.status}\`);
  return respuesta.json();
}

async function cargarSiguiente() {
  // Si ya está cargando, sal. Pide la página paginaActual + 1,
  // añade los productos, actualiza el estado y enfoca el primero nuevo.
}

boton.addEventListener('click', cargarSiguiente);
`,
      pistas: [
        "Guarda contra los dobles clics al principio: `if (cargando) return; cargando = true;`, y en un `finally` vuelve a poner `cargando = false`.",
        "`const datos = await obtenerJSON('/api/productos?pagina=' + (paginaActual + 1));`, luego `paginaActual = datos.pagina;` y `lista.append(...nuevos)`, donde `nuevos` son los `li` creados con `tabIndex = -1`.",
        "Después: `estado.textContent = 'Mostrando ' + lista.children.length + ' de ' + datos.total;`, `boton.hidden = paginaActual >= datos.totalPaginas;` y `nuevos[0].focus();`.",
      ],
      solucion: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');
const boton = document.querySelector('#cargar-mas');

let paginaActual = 0;
let cargando = false;

async function obtenerJSON(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(\`Error \${respuesta.status}\`);
  return respuesta.json();
}

function crearLi(producto) {
  const li = document.createElement('li');
  li.textContent = producto.nombre;
  // -1 permite darle el foco por código sin añadirlo al orden de tabulación.
  li.tabIndex = -1;
  return li;
}

async function cargarSiguiente() {
  if (cargando) return;
  cargando = true;
  try {
    const datos = await obtenerJSON(\`/api/productos?pagina=\${paginaActual + 1}\`);
    paginaActual = datos.pagina;
    const nuevos = datos.productos.map(crearLi);
    lista.append(...nuevos);
    estado.textContent = \`Mostrando \${lista.children.length} de \${datos.total}\`;
    boton.hidden = paginaActual >= datos.totalPaginas;
    nuevos[0]?.focus();
  } catch {
    estado.textContent = 'No se pudieron cargar más productos.';
  } finally {
    cargando = false;
  }
}

boton.addEventListener('click', cargarSiguiente);
`,
      pruebas: [
        {
          descripcion: 'El botón carga la primera página',
          codigo: `
            pulsar($('#cargar-mas'));
            ${HASTA}
            await hasta(() => $$('#productos li').length > 0);
            const textos = textosVisibles('#productos li');
            afirmar(iguales(textos, ['Teclado', 'Ratón', 'Monitor', 'Auriculares']), 'La lista muestra ' + JSON.stringify(textos) + '.');
            afirmar($('#estado').textContent.trim() === 'Mostrando 4 de 12', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
          `,
        },
        {
          descripcion: 'Cada carga añade la página siguiente sin borrar las anteriores',
          codigo: `
            afirmar(typeof cargarSiguiente === 'function', 'No encuentro la función cargarSiguiente.');
            await cargarSiguiente();
            await cargarSiguiente();
            const textos = textosVisibles('#productos li');
            afirmar(textos.length === 8, 'Tras dos cargas esperaba 8 productos y hay ' + textos.length + '. ¿Usas append en vez de replaceChildren?');
            afirmar(textos[0] === 'Teclado' && textos[4] === 'Webcam', 'El orden no es el esperado: ' + JSON.stringify(textos) + '.');
            afirmar(servidor.peticiones.some((url) => url.includes('pagina=2')), 'No veo ninguna petición con pagina=2. Peticiones: ' + JSON.stringify(servidor.peticiones) + '.');
            afirmar($('#estado').textContent.trim() === 'Mostrando 8 de 12', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
          `,
        },
        {
          descripcion: 'En la última página se oculta el botón',
          codigo: `
            await cargarSiguiente();
            afirmar(!$('#cargar-mas').hidden, 'Tras la primera página aún quedan más: el botón debe seguir visible.');
            await cargarSiguiente();
            await cargarSiguiente();
            afirmar(textosVisibles('#productos li').length === 12, 'Tras tres cargas debería haber 12 productos.');
            afirmar($('#cargar-mas').hidden, 'En la última página, #cargar-mas debería ocultarse.');
          `,
        },
        {
          descripcion: 'Dos clics rápidos solo hacen una petición',
          codigo: `
            pulsar($('#cargar-mas'));
            pulsar($('#cargar-mas'));
            ${HASTA}
            await hasta(() => $$('#productos li').length > 0);
            await esperar(200);
            afirmar(servidor.peticiones.length === 1, 'Dos clics seguidos hicieron ' + servidor.peticiones.length + ' peticiones. Usa la variable cargando para ignorar el segundo.');
            afirmar(textosVisibles('#productos li').length === 4, 'Debería haber 4 productos, sin duplicados.');
          `,
        },
        {
          descripcion: 'El foco va al primer producto nuevo',
          codigo: `
            await cargarSiguiente();
            await cargarSiguiente();
            const quinto = $$('#productos li')[4];
            afirmar(quinto, 'No hay un quinto producto en la lista.');
            afirmar(tieneFoco(quinto), 'Tras la segunda carga, el foco debería estar en el quinto producto (el primero nuevo). Dale tabIndex = -1 y llama a focus().');
          `,
        },
      ],
    },
    {
      id: 'buscador-cancelable',
      titulo: 'Buscador que cancela la petición anterior',
      enunciado: [
        '`/api/buscar?q=texto` devuelve un array con los productos cuyo nombre contiene el texto, sin importar tildes ni mayúsculas.',
        'Al escribir rápido, cada tecla lanza una búsqueda. Si una respuesta antigua llega tarde, puede pisar a la buena. La solución es cancelar la anterior con `AbortController`.',
        'Escribe `async function buscar(texto)`. Si el texto está vacío (tras `trim`), vacía la lista y `#estado` sin pedir nada. Si no, cancela la búsqueda anterior, pide `/api/buscar?q=` con el texto escapado (`encodeURIComponent`) y pinta los nombres en `#resultados`. Si no hay ninguno, `#estado` dice `Sin resultados para «texto»`.',
        'Una petición cancelada no es un error para quien usa la página: si `error.name === \'AbortError\'`, no hagas nada. Cualquier otro error muestra `Error al buscar` en `#estado`. Conecta `#buscar` en cada `input`.',
      ],
      html: `
  <label for="buscar">Buscar productos</label>
  <input id="buscar" type="search" autocomplete="off">
  <ul id="resultados" class="lista"></ul>
  <p id="estado" class="estado" aria-live="polite"></p>
  ${SERVIDOR_SIMULADO}`,
      css: CSS_API,
      codigoInicial: `const campo = document.querySelector('#buscar');
const lista = document.querySelector('#resultados');
const estado = document.querySelector('#estado');

let controlador = null;

async function buscar(texto) {
  // Texto vacío: limpia y sal.
  // Cancela la búsqueda anterior y crea un AbortController nuevo.
  // fetch con { signal }, pinta resultados o «Sin resultados para «…»».
  // Ignora los AbortError.
}

campo.addEventListener('input', () => buscar(campo.value));
`,
      pistas: [
        "Al principio: `const consulta = texto.trim(); controlador?.abort();`. Si `consulta` está vacía: `lista.replaceChildren(); estado.textContent = ''; return;`.",
        "`controlador = new AbortController(); const respuesta = await fetch('/api/buscar?q=' + encodeURIComponent(consulta), { signal: controlador.signal });`. Comprueba `respuesta.ok` y lee `await respuesta.json()`.",
        "Pinta con `lista.replaceChildren(...productos.map(crearLi))` y `estado.textContent = productos.length ? '' : 'Sin resultados para «' + consulta + '»';`. En el `catch (error)`: `if (error.name === 'AbortError') return;` y si no, `estado.textContent = 'Error al buscar';`.",
      ],
      solucion: `const campo = document.querySelector('#buscar');
const lista = document.querySelector('#resultados');
const estado = document.querySelector('#estado');

let controlador = null;

function crearLi(producto) {
  const li = document.createElement('li');
  li.textContent = producto.nombre;
  return li;
}

async function buscar(texto) {
  const consulta = texto.trim();
  controlador?.abort();
  if (!consulta) {
    lista.replaceChildren();
    estado.textContent = '';
    return;
  }

  controlador = new AbortController();
  try {
    const respuesta = await fetch(\`/api/buscar?q=\${encodeURIComponent(consulta)}\`, { signal: controlador.signal });
    if (!respuesta.ok) throw new Error(\`Error \${respuesta.status}\`);
    const productos = await respuesta.json();
    lista.replaceChildren(...productos.map(crearLi));
    estado.textContent = productos.length ? '' : \`Sin resultados para «\${consulta}»\`;
  } catch (error) {
    if (error.name === 'AbortError') return;
    estado.textContent = 'Error al buscar';
  }
}

campo.addEventListener('input', () => buscar(campo.value));
`,
      pruebas: [
        {
          descripcion: 'Busca y pinta los resultados',
          codigo: `
            afirmar(typeof buscar === 'function', 'No encuentro la función buscar.');
            await buscar('mon');
            const textos = textosVisibles('#resultados li');
            afirmar(iguales(textos, ['Monitor', 'Soporte para monitor']), 'Buscando "mon" obtengo ' + JSON.stringify(textos) + '.');
          `,
        },
        {
          descripcion: 'Escapa el texto en la URL',
          codigo: `
            await buscar('hub usb');
            const ultima = servidor.peticiones[servidor.peticiones.length - 1] || '';
            afirmar(ultima.includes('q=hub%20usb'), 'La petición fue ' + JSON.stringify(ultima) + '. Usa encodeURIComponent para el espacio.');
            afirmar(iguales(textosVisibles('#resultados li'), ['Hub USB']), 'Buscando "hub usb" debería salir Hub USB.');
          `,
        },
        {
          descripcion: 'Avisa cuando no hay resultados',
          codigo: `
            await buscar('zzz');
            afirmar($$('#resultados li').length === 0, 'La lista debería quedar vacía.');
            afirmar($('#estado').textContent.trim() === 'Sin resultados para «zzz»', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
          `,
        },
        {
          descripcion: 'Con el campo vacío, limpia sin pedir nada',
          codigo: `
            await buscar('mon');
            const antes = servidor.peticiones.length;
            await buscar('   ');
            afirmar(servidor.peticiones.length === antes, 'Con el texto vacío no debería hacerse ninguna petición.');
            afirmar($$('#resultados li').length === 0, 'Con el texto vacío, la lista debería vaciarse.');
          `,
        },
        {
          descripcion: 'Al escribir rápido, cancela las búsquedas anteriores',
          codigo: `
            escribir($('#buscar'), 'r');
            escribir($('#buscar'), 'ra');
            escribir($('#buscar'), 'rat');
            ${HASTA}
            await hasta(() => $$('#resultados li').length > 0);
            afirmar(servidor.canceladas === 2, 'Esperaba 2 peticiones canceladas y hubo ' + servidor.canceladas + '. Llama a controlador.abort() antes de cada búsqueda nueva.');
            afirmar(iguales(textosVisibles('#resultados li'), ['Ratón']), 'Al final solo debería verse "Ratón" y se ve ' + JSON.stringify(textosVisibles('#resultados li')) + '.');
            afirmar(!$('#estado').textContent.includes('Error'), 'Una petición cancelada no es un error: ignora los AbortError.');
          `,
        },
        {
          descripcion: 'Un fallo real del servidor sí se muestra',
          codigo: `
            servidor.fallarProxima = true;
            await buscar('mon');
            afirmar($('#estado').textContent.trim() === 'Error al buscar', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '. ¿Compruebas respuesta.ok?');
          `,
        },
      ],
    },
  ],
};

// Nivel 7: promesas y async/await contra una API simulada (el sandbox no tiene red y así las pruebas son deterministas).

const CSS_PROMESAS = `
  .lista { display: grid; gap: 0.375rem; max-width: 28rem; margin: 0.75rem 0 0; padding: 0; list-style: none; }
  .lista li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #1b1c1e; }
  .estado { min-height: 1.5em; margin: 0.75rem 0 0; color: #9c9c9d; }
  .nombre { font-size: 1.25rem; }
`;

// La API vive en el HTML para que el código del alumno no pueda romperla sin querer.
const API_USUARIOS = `
  <script>
    const USUARIOS = { 1: { id: 1, nombre: 'Ana' }, 2: { id: 2, nombre: 'Luis' } };
    const api = {
      retardo: 400,
      obtenerUsuario(id) {
        return new Promise((resolver, rechazar) => {
          setTimeout(() => {
            if (USUARIOS[id]) resolver({ ...USUARIOS[id] });
            else rechazar(new Error('Usuario no encontrado'));
          }, api.retardo);
        });
      },
    };
  </script>`;

const API_PRODUCTOS = `
  <script>
    const PRODUCTOS = {
      1: { nombre: 'Teclado', retardo: 120 },
      2: { nombre: 'Ratón', retardo: 160 },
      3: { nombre: 'Monitor', retardo: 200 },
    };
    const api = {
      obtenerProducto(id) {
        return new Promise((resolver, rechazar) => {
          const producto = PRODUCTOS[id];
          if (!producto) {
            setTimeout(() => rechazar(new Error('Producto ' + id + ' no existe')), 50);
            return;
          }
          setTimeout(() => resolver({ id, nombre: producto.nombre }), producto.retardo);
        });
      },
    };
  </script>`;

const API_LENTA = `
  <script>
    const api = {
      consultar() {
        return new Promise((resolver) => setTimeout(() => resolver('Datos del servidor'), 1000));
      },
    };
  </script>`;

export const nivelPromesas = {
  id: 'promesas',
  titulo: 'Promesas y async/await',
  descripcion: 'Código asíncrono sin enredos: crear promesas, esperar con await, gestionar errores, trabajar en paralelo y poner límites de tiempo.',
  chuleta: [
    { codigo: 'new Promise((resolver, rechazar) => { … })', explicacion: 'Crea una promesa. Llama a resolver(valor) si va bien o a rechazar(error) si falla.' },
    { codigo: 'promesa.then(valor => …).catch(error => …)', explicacion: 'Encadena qué hacer cuando la promesa se cumple o falla.' },
    { codigo: 'async function cargar() { const datos = await promesa; }', explicacion: 'await pausa la función hasta que la promesa termina, sin bloquear la página.' },
    { codigo: 'try { await … } catch (error) { … } finally { … }', explicacion: 'catch recoge el rechazo; finally se ejecuta siempre, vaya bien o mal.' },
    { codigo: 'await Promise.all([a, b, c])', explicacion: 'Espera a todas en paralelo. Si una falla, falla todo.' },
    { codigo: 'await Promise.allSettled([a, b])', explicacion: 'Espera a todas y dice cuáles se cumplieron (fulfilled) y cuáles fallaron (rejected).' },
    { codigo: 'await Promise.race([promesa, limite])', explicacion: 'Gana la primera que termine, se cumpla o falle.' },
    { codigo: 'clearTimeout(temporizador)', explicacion: 'Cancela un setTimeout que ya no hace falta.' },
  ],
  sugerencias: [
    { texto: 'Promise', detalle: 'new Promise((resolver, rechazar) => …)' },
    { texto: 'then', detalle: 'promesa.then(fn)' },
    { texto: 'catch', detalle: 'promesa.catch(fn)' },
    { texto: 'finally', detalle: 'se ejecuta siempre' },
    { texto: 'async', detalle: 'async function …' },
    { texto: 'await', detalle: 'espera una promesa' },
    { texto: 'all', detalle: 'Promise.all([…])' },
    { texto: 'allSettled', detalle: 'Promise.allSettled([…])' },
    { texto: 'race', detalle: 'Promise.race([…])' },
    { texto: 'fulfilled', detalle: "resultado.status === 'fulfilled'" },
    { texto: 'obtenerUsuario', detalle: 'api.obtenerUsuario(id)' },
    { texto: 'obtenerProducto', detalle: 'api.obtenerProducto(id)' },
  ],
  ejercicios: [
    {
      id: 'crear-promesa',
      titulo: 'Crear una promesa',
      enunciado: [
        'Escribe `retrasar(ms)`, que devuelve una promesa que se cumple cuando pasan `ms` milisegundos. Es la forma de convertir `setTimeout` en algo que se puede esperar.',
        'Al pulsar `#avisar`: el botón se desactiva, `#estado` dice `Esperando…`, y medio segundo después (`retrasar(500)`) `#estado` dice `Listo` y el botón se vuelve a activar. Usa `.then()`.',
      ],
      html: `
  <button type="button" id="avisar">Avisarme en medio segundo</button>
  <p id="estado" class="estado" aria-live="polite"></p>`,
      css: CSS_PROMESAS,
      codigoInicial: `const boton = document.querySelector('#avisar');
const estado = document.querySelector('#estado');

function retrasar(ms) {
  // Devuelve una promesa que se cumple con setTimeout.
}

boton.addEventListener('click', () => {
  // Desactiva, avisa, espera 500 ms con retrasar y termina.
});
`,
      pistas: [
        'La promesa envuelve al temporizador: `return new Promise((resolver) => setTimeout(resolver, ms));`.',
        "Antes de esperar: `boton.disabled = true; estado.textContent = 'Esperando…';`.",
        "Después: `retrasar(500).then(() => { estado.textContent = 'Listo'; boton.disabled = false; });`.",
      ],
      solucion: `const boton = document.querySelector('#avisar');
const estado = document.querySelector('#estado');

function retrasar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

boton.addEventListener('click', () => {
  boton.disabled = true;
  estado.textContent = 'Esperando…';
  retrasar(500).then(() => {
    estado.textContent = 'Listo';
    boton.disabled = false;
  });
});
`,
      pruebas: [
        {
          descripcion: '`retrasar` devuelve una promesa',
          codigo: `
            afirmar(typeof retrasar === 'function', 'No encuentro la función retrasar.');
            afirmar(retrasar(10) instanceof Promise, 'retrasar(10) debería devolver una promesa (new Promise).');
          `,
        },
        {
          descripcion: 'La promesa se cumple después de `ms` milisegundos',
          codigo: `
            const inicio = performance.now();
            await retrasar(150);
            const transcurrido = performance.now() - inicio;
            afirmar(transcurrido >= 140, 'Se cumplió a los ' + Math.round(transcurrido) + ' ms. Esperaba unos 150.');
          `,
        },
        {
          descripcion: 'Al pulsar, se desactiva el botón y dice «Esperando…»',
          codigo: `
            pulsar($('#avisar'));
            afirmar($('#avisar').disabled, 'El botón debería desactivarse mientras espera.');
            afirmar($('#estado').textContent.trim() === 'Esperando…', '#estado debería decir "Esperando…" y dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
          `,
        },
        {
          descripcion: 'Medio segundo después dice «Listo» y el botón vuelve a funcionar',
          codigo: `
            pulsar($('#avisar'));
            await esperar(650);
            afirmar($('#estado').textContent.trim() === 'Listo', '#estado debería decir "Listo" y dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
            afirmar(!$('#avisar').disabled, 'El botón debería volver a estar activo.');
          `,
        },
      ],
    },
    {
      id: 'async-await',
      titulo: 'async/await y errores',
      enunciado: [
        'La página tiene una API simulada: `api.obtenerUsuario(id)` devuelve una promesa que, tras un retardo, se cumple con `{ id, nombre }` o se rechaza con el error `Usuario no encontrado`. Existen los usuarios 1 y 2.',
        'Escribe `async function cargarUsuario(id)`. Mientras carga, `#cargar` está desactivado y `#estado` dice `Cargando…`. Si va bien, escribe el nombre en `#nombre` y vacía `#estado`. Si falla, `#estado` dice `Error: ` seguido del mensaje del error.',
        'Pase lo que pase, el botón vuelve a activarse (`finally`) y la función nunca termina rechazada. Conecta `#cargar` con el número escrito en `#id-usuario`.',
      ],
      html: `
  <label for="id-usuario">Número de usuario</label>
  <input id="id-usuario" type="number" value="1" min="1">
  <button type="button" id="cargar">Cargar usuario</button>
  <p id="nombre" class="nombre"></p>
  <p id="estado" class="estado" aria-live="polite"></p>
  ${API_USUARIOS}`,
      css: CSS_PROMESAS,
      codigoInicial: `const boton = document.querySelector('#cargar');
const campo = document.querySelector('#id-usuario');
const nombre = document.querySelector('#nombre');
const estado = document.querySelector('#estado');

async function cargarUsuario(id) {
  // Desactiva el botón y avisa de que carga.
  // try: await api.obtenerUsuario(id) y pinta el nombre.
  // catch: muestra el error. finally: reactiva el botón.
}

// Conecta el botón.
`,
      pistas: [
        "Antes del `try`: `boton.disabled = true; estado.textContent = 'Cargando…';`.",
        "Dentro del `try`: `const usuario = await api.obtenerUsuario(id); nombre.textContent = usuario.nombre; estado.textContent = '';`.",
        "`catch (error) { estado.textContent = 'Error: ' + error.message; } finally { boton.disabled = false; }`. Y el botón: `boton.addEventListener('click', () => cargarUsuario(Number(campo.value)));`.",
      ],
      solucion: `const boton = document.querySelector('#cargar');
const campo = document.querySelector('#id-usuario');
const nombre = document.querySelector('#nombre');
const estado = document.querySelector('#estado');

async function cargarUsuario(id) {
  boton.disabled = true;
  estado.textContent = 'Cargando…';
  try {
    const usuario = await api.obtenerUsuario(id);
    nombre.textContent = usuario.nombre;
    estado.textContent = '';
  } catch (error) {
    estado.textContent = \`Error: \${error.message}\`;
  } finally {
    boton.disabled = false;
  }
}

boton.addEventListener('click', () => cargarUsuario(Number(campo.value)));
`,
      pruebas: [
        {
          descripcion: 'Mientras carga, avisa y desactiva el botón',
          codigo: `
            afirmar(typeof cargarUsuario === 'function', 'No encuentro la función cargarUsuario.');
            api.retardo = 60;
            const carga = cargarUsuario(1);
            afirmar(carga instanceof Promise, 'cargarUsuario debería ser una función async.');
            afirmar($('#estado').textContent.trim() === 'Cargando…', '#estado debería decir "Cargando…" mientras espera.');
            afirmar($('#cargar').disabled, 'El botón debería estar desactivado mientras carga.');
            await carga;
          `,
        },
        {
          descripcion: 'Si va bien, muestra el nombre y reactiva el botón',
          codigo: `
            api.retardo = 60;
            await cargarUsuario(1);
            afirmar($('#nombre').textContent.trim() === 'Ana', '#nombre debería decir "Ana" y dice ' + JSON.stringify($('#nombre').textContent.trim()) + '.');
            afirmar($('#estado').textContent.trim() === '', '#estado debería quedar vacío al terminar bien.');
            afirmar(!$('#cargar').disabled, 'El botón debería volver a estar activo.');
          `,
        },
        {
          descripcion: 'Si falla, explica el error y no rechaza',
          codigo: `
            api.retardo = 60;
            let rechazada = false;
            await cargarUsuario(99).catch(() => { rechazada = true; });
            afirmar(!rechazada, 'cargarUsuario(99) terminó rechazada. Recoge el error con try/catch.');
            afirmar($('#estado').textContent.trim() === 'Error: Usuario no encontrado', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '. Esperaba "Error: Usuario no encontrado".');
            afirmar(!$('#cargar').disabled, 'Tras un error, el botón también debe reactivarse (finally).');
          `,
        },
        {
          descripcion: 'El botón carga el usuario del campo',
          codigo: `
            api.retardo = 60;
            escribir($('#id-usuario'), '2');
            pulsar($('#cargar'));
            await esperar(200);
            afirmar($('#nombre').textContent.trim() === 'Luis', 'Tras pedir el usuario 2, #nombre debería decir "Luis".');
          `,
        },
      ],
    },
    {
      id: 'paralelo',
      titulo: 'Varias promesas en paralelo',
      enunciado: [
        'Ahora `api.obtenerProducto(id)` devuelve `{ id, nombre }`. Los productos 1, 2 y 3 existen y tardan entre 120 y 200 ms. Cualquier otro id se rechaza.',
        'Escribe `cargarTodos(ids)`, que pide todos los productos **a la vez** y devuelve el array de productos en el mismo orden. Si uno falla, falla entera.',
        'Escribe `cargarLosQuePuedas(ids)`, que devuelve `{ cargados, fallidos }`: los nombres que llegaron y cuántos fallaron. Al pulsar `#cargar`, pinta en `#productos` los que lleguen de `[1, 2, 3, 4]` y escribe en `#estado` `1 producto no se pudo cargar`.',
      ],
      html: `
  <button type="button" id="cargar">Cargar productos</button>
  <ul id="productos" class="lista"></ul>
  <p id="estado" class="estado" aria-live="polite"></p>
  ${API_PRODUCTOS}`,
      css: CSS_PROMESAS,
      codigoInicial: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');

async function cargarTodos(ids) {
  // Lanza todas las peticiones a la vez y espéralas juntas.
}

async function cargarLosQuePuedas(ids) {
  // Usa Promise.allSettled y separa las cumplidas de las rechazadas.
}

document.querySelector('#cargar').addEventListener('click', async () => {
  // Pinta los nombres y el número de fallos.
});
`,
      pistas: [
        'No hagas `await` dentro de un bucle: eso las pide de una en una. Crea primero todas las promesas: `return Promise.all(ids.map((id) => api.obtenerProducto(id)));`.',
        "Con allSettled: `const resultados = await Promise.allSettled(ids.map((id) => api.obtenerProducto(id)));` y luego filtra los de `status === 'fulfilled'` y lee su `value.nombre`.",
        "En el botón: `const { cargados, fallidos } = await cargarLosQuePuedas([1, 2, 3, 4]);`, crea un `li` por nombre y escribe `fallidos + ' producto no se pudo cargar'` en `#estado`.",
      ],
      solucion: `const lista = document.querySelector('#productos');
const estado = document.querySelector('#estado');

async function cargarTodos(ids) {
  return Promise.all(ids.map((id) => api.obtenerProducto(id)));
}

async function cargarLosQuePuedas(ids) {
  const resultados = await Promise.allSettled(ids.map((id) => api.obtenerProducto(id)));
  const cargados = resultados
    .filter((resultado) => resultado.status === 'fulfilled')
    .map((resultado) => resultado.value.nombre);
  return { cargados, fallidos: resultados.length - cargados.length };
}

function crearLi(texto) {
  const li = document.createElement('li');
  li.textContent = texto;
  return li;
}

document.querySelector('#cargar').addEventListener('click', async () => {
  const { cargados, fallidos } = await cargarLosQuePuedas([1, 2, 3, 4]);
  lista.replaceChildren(...cargados.map(crearLi));
  estado.textContent = fallidos > 0 ? \`\${fallidos} producto no se pudo cargar\` : '';
});
`,
      pruebas: [
        {
          descripcion: '`cargarTodos` devuelve los productos en orden',
          codigo: `
            afirmar(typeof cargarTodos === 'function', 'No encuentro la función cargarTodos.');
            const productos = await cargarTodos([1, 2, 3]);
            afirmar(Array.isArray(productos), 'cargarTodos debería devolver un array.');
            const nombres = productos.map((producto) => producto && producto.nombre);
            afirmar(iguales(nombres, ['Teclado', 'Ratón', 'Monitor']), 'Obtengo ' + JSON.stringify(nombres) + '.');
          `,
        },
        {
          descripcion: 'Las peticiones van en paralelo, no una detrás de otra',
          codigo: `
            const original = api.obtenerProducto;
            let activas = 0;
            let maximoActivas = 0;
            api.obtenerProducto = (id) => {
              activas += 1;
              maximoActivas = Math.max(maximoActivas, activas);
              return original(id).finally(() => { activas -= 1; });
            };
            await cargarTodos([1, 2, 3]);
            afirmar(maximoActivas === 3, 'Como mucho hubo ' + maximoActivas + ' petición(es) a la vez. Crea todas las promesas antes de esperar: no uses await dentro del bucle.');
          `,
        },
        {
          descripcion: 'Si un producto falla, `cargarTodos` se rechaza',
          codigo: `
            let error = null;
            try { await cargarTodos([1, 4]); } catch (motivo) { error = motivo; }
            afirmar(error, 'cargarTodos([1, 4]) debería rechazarse porque el 4 no existe.');
          `,
        },
        {
          descripcion: '`cargarLosQuePuedas` separa los cargados de los fallidos',
          codigo: `
            afirmar(typeof cargarLosQuePuedas === 'function', 'No encuentro la función cargarLosQuePuedas.');
            const resultado = await cargarLosQuePuedas([1, 2, 4]);
            afirmar(iguales(resultado, { cargados: ['Teclado', 'Ratón'], fallidos: 1 }), 'Obtengo ' + JSON.stringify(resultado) + '. Esperaba {"cargados":["Teclado","Ratón"],"fallidos":1}.');
          `,
        },
        {
          descripcion: 'El botón pinta los productos y avisa del fallo',
          codigo: `
            pulsar($('#cargar'));
            await esperar(400);
            const textos = textosVisibles('#productos li');
            afirmar(iguales(textos, ['Teclado', 'Ratón', 'Monitor']), 'La lista muestra ' + JSON.stringify(textos) + '.');
            afirmar($('#estado').textContent.trim() === '1 producto no se pudo cargar', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
          `,
        },
      ],
    },
    {
      id: 'tiempo-limite',
      titulo: 'Tiempo límite con Promise.race',
      enunciado: [
        'Una petición que no responde no debería dejar la interfaz esperando para siempre. Escribe `conTiempoLimite(promesa, ms)`: devuelve lo mismo que `promesa`, pero si tarda más de `ms`, se rechaza con el error `Tiempo agotado`.',
        'Si la promesa original falla antes, el error debe ser el suyo. Cancela el temporizador cuando ya no haga falta.',
        'Al pulsar `#consultar`, llama a `api.consultar()` (tarda 1 segundo) con un límite de 300 ms y muestra en `#estado` el resultado o `Error: Tiempo agotado`.',
      ],
      html: `
  <button type="button" id="consultar">Consultar servidor</button>
  <p id="estado" class="estado" aria-live="polite"></p>
  ${API_LENTA}`,
      css: CSS_PROMESAS,
      codigoInicial: `const LIMITE_MS = 300;
const estado = document.querySelector('#estado');

function conTiempoLimite(promesa, ms) {
  // Crea una promesa que se rechaza a los ms y haz que compita con la original.
}

document.querySelector('#consultar').addEventListener('click', async () => {
  // Consulta con límite y muestra el resultado o el error.
});
`,
      pistas: [
        "Crea la promesa límite guardando el temporizador: `let temporizador; const limite = new Promise((_, rechazar) => { temporizador = setTimeout(() => rechazar(new Error('Tiempo agotado')), ms); });`.",
        'Haz que compitan y limpia al terminar: `return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));`.',
        "En el botón: `try { estado.textContent = await conTiempoLimite(api.consultar(), LIMITE_MS); } catch (error) { estado.textContent = 'Error: ' + error.message; }`.",
      ],
      solucion: `const LIMITE_MS = 300;
const estado = document.querySelector('#estado');

function conTiempoLimite(promesa, ms) {
  let temporizador;
  const limite = new Promise((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error('Tiempo agotado')), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

document.querySelector('#consultar').addEventListener('click', async () => {
  estado.textContent = 'Consultando…';
  try {
    estado.textContent = await conTiempoLimite(api.consultar(), LIMITE_MS);
  } catch (error) {
    estado.textContent = \`Error: \${error.message}\`;
  }
});
`,
      pruebas: [
        {
          descripcion: 'Si la promesa llega a tiempo, devuelve su valor',
          codigo: `
            afirmar(typeof conTiempoLimite === 'function', 'No encuentro la función conTiempoLimite.');
            const rapida = new Promise((resolver) => setTimeout(() => resolver('ok'), 50));
            const valor = await conTiempoLimite(rapida, 300);
            afirmar(valor === 'ok', 'Esperaba "ok" y obtengo ' + JSON.stringify(valor) + '.');
          `,
        },
        {
          descripcion: 'Si tarda demasiado, se rechaza con «Tiempo agotado»',
          codigo: `
            const lenta = new Promise((resolver) => setTimeout(() => resolver('tarde'), 800));
            let mensaje = null;
            try { await conTiempoLimite(lenta, 100); } catch (error) { mensaje = error.message; }
            afirmar(mensaje === 'Tiempo agotado', 'Esperaba el error "Tiempo agotado" y obtengo ' + JSON.stringify(mensaje) + '.');
          `,
        },
        {
          descripcion: 'Si la promesa falla antes, conserva su error',
          codigo: `
            let mensaje = null;
            try { await conTiempoLimite(Promise.reject(new Error('Fallo de red')), 300); } catch (error) { mensaje = error.message; }
            afirmar(mensaje === 'Fallo de red', 'Esperaba el error original "Fallo de red" y obtengo ' + JSON.stringify(mensaje) + '.');
          `,
        },
        {
          descripcion: 'El botón muestra «Error: Tiempo agotado»',
          codigo: `
            pulsar($('#consultar'));
            await esperar(500);
            const texto = $('#estado').textContent.trim();
            afirmar(texto === 'Error: Tiempo agotado', '#estado dice ' + JSON.stringify(texto) + '. Esperaba "Error: Tiempo agotado".');
          `,
        },
      ],
    },
  ],
};

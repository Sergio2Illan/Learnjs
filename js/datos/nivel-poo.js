// Nivel 6: programación orientada a objetos con clases: encapsulación, herencia y componentes.

const CSS_LISTA = `
  .lista { display: grid; gap: 0.375rem; max-width: 28rem; margin: 0; padding: 0; list-style: none; }
  .lista li { padding: 0.5rem 0.75rem; border-radius: 0.5rem; background: #1b1c1e; }
  .nota { margin: 0.75rem 0 0; color: #9c9c9d; font-size: 0.875rem; }
`;

const HTML_CUENTA = `
  <p id="saldo">Saldo: 100 €</p>
  <label for="cantidad">Cantidad</label>
  <input id="cantidad" type="number" inputmode="decimal" aria-describedby="mensaje">
  <p>
    <button type="button" id="ingresar">Ingresar</button>
    <button type="button" id="retirar">Retirar</button>
  </p>
  <p id="mensaje" class="nota" aria-live="polite"></p>`;

const crearContador = (id) => `
  <div class="contador" id="${id}">
    <button type="button" data-accion="restar" aria-label="Restar">−</button>
    <output class="contador__valor">–</output>
    <button type="button" data-accion="sumar" aria-label="Sumar">+</button>
  </div>`;

const CSS_CONTADOR = `
  .contador { display: inline-flex; align-items: center; gap: 0.75rem; margin: 0 1rem 1rem 0;
    padding: 0.5rem; border-radius: 0.75rem; background: #1b1c1e; }
  .contador__valor { min-width: 3ch; font-size: 1.25rem; text-align: center; }
`;

const CLASE_FIGURA = `class Figura {
  constructor(nombre) {
    this.nombre = nombre;
  }

  area() {
    throw new Error(\`\${this.nombre} debe implementar area()\`);
  }

  describir() {
    return \`\${this.nombre}: \${this.area().toFixed(2)} m²\`;
  }
}`;

export const nivelPoo = {
  id: 'poo',
  titulo: 'POO con clases',
  descripcion: 'Clases, getters, campos privados, herencia y componentes de interfaz que se crean y se destruyen.',
  chuleta: [
    { codigo: 'class Producto { constructor(nombre) { this.nombre = nombre; } }', explicacion: 'El constructor se ejecuta con new y prepara la instancia.' },
    { codigo: 'get precioConIva() { return … }', explicacion: 'Un getter se lee como una propiedad, sin paréntesis.' },
    { codigo: 'static IVA = 0.21', explicacion: 'Pertenece a la clase, no a cada instancia: Producto.IVA.' },
    { codigo: '#saldo = 0', explicacion: 'Campo privado: fuera de la clase no se puede leer ni cambiar.' },
    { codigo: "throw new Error('Mensaje claro')", explicacion: 'Corta la operación y explica qué ha fallado.' },
    { codigo: 'class Circulo extends Figura', explicacion: 'Circulo hereda las propiedades y métodos de Figura.' },
    { codigo: "super('Círculo')", explicacion: 'Llama al constructor del padre. Va antes de usar this.' },
    { codigo: 'figura instanceof Figura', explicacion: 'Comprueba si un objeto viene de una clase o de sus hijas.' },
    { codigo: 'alPulsar = (evento) => { … }', explicacion: 'Método como función flecha: this siempre es la instancia, también en listeners.' },
  ],
  sugerencias: [
    { texto: 'class', detalle: 'class Nombre { … }' },
    { texto: 'constructor', detalle: '(parámetros) { … }' },
    { texto: 'this', detalle: 'la instancia' },
    { texto: 'extends', detalle: 'class Hija extends Padre' },
    { texto: 'super', detalle: '(…) constructor del padre' },
    { texto: 'static', detalle: 'miembro de la clase' },
    { texto: 'instanceof', detalle: 'objeto instanceof Clase' },
    { texto: 'precioConIva', detalle: 'getter' },
    { texto: 'Error', detalle: "new Error('mensaje')" },
  ],
  ejercicios: [
    {
      id: 'primera-clase',
      titulo: 'Tu primera clase',
      enunciado: [
        'Crea la clase `Producto`. Su constructor recibe `nombre` y `precio` y los guarda en la instancia.',
        'Añade una propiedad estática `IVA` con el valor `0.21`, un getter `precioConIva` que devuelva el precio con IVA redondeado a 2 decimales, y un método `describir()` que devuelva por ejemplo `Teclado — 60.50 €`.',
        'Por último, crea un `Producto` por cada elemento de `datos` y pinta su descripción en un `li` dentro de `#catalogo`.',
      ],
      html: '<ul id="catalogo" class="lista"></ul>',
      css: CSS_LISTA,
      codigoInicial: `const datos = [['Teclado', 50], ['Ratón', 20], ['Monitor', 200]];
const catalogo = document.querySelector('#catalogo');

class Producto {
  constructor(nombre, precio) {
    // Guarda nombre y precio en this.
  }

  // Añade static IVA, el getter precioConIva y describir().
}

// Crea los productos y pinta sus descripciones en #catalogo.
`,
      pistas: [
        'Dentro del constructor: `this.nombre = nombre;` y `this.precio = precio;`. Encima del constructor: `static IVA = 0.21;`.',
        'El getter: `get precioConIva() { return Math.round(this.precio * (1 + Producto.IVA) * 100) / 100; }`. Para describir, usa `this.precioConIva.toFixed(2)`.',
        "Para pintar: `const elementos = datos.map(([nombre, precio]) => crearLi(new Producto(nombre, precio).describir()));` con una función que haga `document.createElement('li')` y le ponga `textContent`. Después, `catalogo.append(...elementos)`.",
      ],
      solucion: `const datos = [['Teclado', 50], ['Ratón', 20], ['Monitor', 200]];
const catalogo = document.querySelector('#catalogo');

class Producto {
  static IVA = 0.21;

  constructor(nombre, precio) {
    this.nombre = nombre;
    this.precio = precio;
  }

  get precioConIva() {
    return Math.round(this.precio * (1 + Producto.IVA) * 100) / 100;
  }

  describir() {
    return \`\${this.nombre} — \${this.precioConIva.toFixed(2)} €\`;
  }
}

function crearLi(texto) {
  const li = document.createElement('li');
  li.textContent = texto;
  return li;
}

const productos = datos.map(([nombre, precio]) => new Producto(nombre, precio));
catalogo.append(...productos.map((producto) => crearLi(producto.describir())));
`,
      pruebas: [
        {
          descripcion: 'El constructor guarda `nombre` y `precio`',
          codigo: `
            afirmar(typeof Producto === 'function', 'No encuentro la clase Producto.');
            const teclado = new Producto('Teclado', 50);
            afirmar(teclado.nombre === 'Teclado', 'nombre debería ser "Teclado" y es ' + JSON.stringify(teclado.nombre) + '.');
            afirmar(teclado.precio === 50, 'precio debería ser 50 y es ' + JSON.stringify(teclado.precio) + '.');
          `,
        },
        {
          descripcion: '`Producto.IVA` es estático y vale 0.21',
          codigo: `
            afirmar(Producto.IVA === 0.21, 'Producto.IVA debería valer 0.21 y vale ' + JSON.stringify(Producto.IVA) + '.');
            afirmar(!Object.hasOwn(new Producto('A', 1), 'IVA'), 'IVA debe ser de la clase (static), no de cada instancia.');
          `,
        },
        {
          descripcion: '`precioConIva` es un getter y redondea a 2 decimales',
          codigo: `
            const descriptor = Object.getOwnPropertyDescriptor(Producto.prototype, 'precioConIva');
            afirmar(descriptor && typeof descriptor.get === 'function', 'precioConIva debe ser un getter: get precioConIva() { … }.');
            afirmar(new Producto('Teclado', 50).precioConIva === 60.5, 'Para 50 € esperaba 60.5.');
            afirmar(new Producto('Ratón', 20).precioConIva === 24.2, 'Para 20 € esperaba 24.2.');
          `,
        },
        {
          descripcion: '`describir()` devuelve «Teclado — 60.50 €»',
          codigo: `
            const texto = new Producto('Teclado', 50).describir();
            afirmar(texto === 'Teclado — 60.50 €', 'describir() devuelve ' + JSON.stringify(texto) + '.');
          `,
        },
        {
          descripcion: '`#catalogo` muestra los tres productos',
          codigo: `
            const esperado = ['Teclado — 60.50 €', 'Ratón — 24.20 €', 'Monitor — 242.00 €'];
            const textos = textosVisibles('#catalogo li');
            afirmar(iguales(textos, esperado), 'El catálogo muestra ' + JSON.stringify(textos) + '.');
          `,
        },
      ],
    },
    {
      id: 'encapsulacion',
      titulo: 'Encapsulación con campos privados',
      enunciado: [
        'Crea la clase `CuentaBancaria`. Guarda el saldo en un campo privado `#saldo` y exponlo solo para leer con un getter `saldo`.',
        '`ingresar(cantidad)` y `retirar(cantidad)` cambian el saldo. Si la cantidad no es un número mayor que 0, lanzan `Error` con el mensaje `La cantidad debe ser un número positivo`. Si no hay saldo suficiente, `retirar` lanza `Error` con el mensaje `Saldo insuficiente`.',
        'Conecta la interfaz: la cuenta empieza con 100 €. Los botones usan el valor de `#cantidad`, actualizan `#saldo` (por ejemplo `Saldo: 60 €`) y, si hay un error, muestran su mensaje en `#mensaje`.',
      ],
      html: HTML_CUENTA,
      css: CSS_LISTA,
      codigoInicial: `class CuentaBancaria {
  // Declara el campo privado #saldo.

  constructor(titular, saldoInicial = 0) {
    this.titular = titular;
  }

  // get saldo(), ingresar(cantidad) y retirar(cantidad).
}

const cuenta = new CuentaBancaria('Ana', 100);
const campo = document.querySelector('#cantidad');
const textoSaldo = document.querySelector('#saldo');
const mensaje = document.querySelector('#mensaje');

// Conecta #ingresar y #retirar.
`,
      pistas: [
        'Declara `#saldo = 0;` dentro de la clase y en el constructor haz `this.#saldo = saldoInicial;`. El getter: `get saldo() { return this.#saldo; }`.',
        "Valida con un retorno temprano: `if (!Number.isFinite(cantidad) || cantidad <= 0) throw new Error('La cantidad debe ser un número positivo');`. En retirar, comprueba también `cantidad > this.#saldo`.",
        "Escribe una función `operar(metodo)` que haga `try { cuenta[metodo](Number(campo.value)); mensaje.textContent = ''; } catch (error) { mensaje.textContent = error.message; }` y luego pinte el saldo. Úsala en los dos botones.",
      ],
      solucion: `class CuentaBancaria {
  #saldo = 0;

  constructor(titular, saldoInicial = 0) {
    this.titular = titular;
    this.#saldo = saldoInicial;
  }

  get saldo() {
    return this.#saldo;
  }

  #validar(cantidad) {
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      throw new Error('La cantidad debe ser un número positivo');
    }
  }

  ingresar(cantidad) {
    this.#validar(cantidad);
    this.#saldo += cantidad;
  }

  retirar(cantidad) {
    this.#validar(cantidad);
    if (cantidad > this.#saldo) throw new Error('Saldo insuficiente');
    this.#saldo -= cantidad;
  }
}

const cuenta = new CuentaBancaria('Ana', 100);
const campo = document.querySelector('#cantidad');
const textoSaldo = document.querySelector('#saldo');
const mensaje = document.querySelector('#mensaje');

function operar(metodo) {
  try {
    cuenta[metodo](Number(campo.value));
    mensaje.textContent = '';
  } catch (error) {
    mensaje.textContent = error.message;
  }
  textoSaldo.textContent = \`Saldo: \${cuenta.saldo} €\`;
}

document.querySelector('#ingresar').addEventListener('click', () => operar('ingresar'));
document.querySelector('#retirar').addEventListener('click', () => operar('retirar'));
`,
      pruebas: [
        {
          descripcion: 'Ingresar y retirar cambian el saldo',
          codigo: `
            afirmar(typeof CuentaBancaria === 'function', 'No encuentro la clase CuentaBancaria.');
            const prueba = new CuentaBancaria('Luis', 100);
            afirmar(prueba.saldo === 100, 'El saldo inicial debería ser 100 y es ' + JSON.stringify(prueba.saldo) + '.');
            prueba.ingresar(50);
            afirmar(prueba.saldo === 150, 'Tras ingresar 50, esperaba 150 y es ' + JSON.stringify(prueba.saldo) + '.');
            prueba.retirar(30);
            afirmar(prueba.saldo === 120, 'Tras retirar 30, esperaba 120 y es ' + JSON.stringify(prueba.saldo) + '.');
          `,
        },
        {
          descripcion: 'El saldo no se puede cambiar desde fuera',
          codigo: `
            const prueba = new CuentaBancaria('Luis', 100);
            afirmar(!Object.getOwnPropertyNames(prueba).some((nombre) => /saldo/i.test(nombre)), 'El saldo está en una propiedad pública. Usa el campo privado #saldo.');
            try { prueba.saldo = 1000; } catch { /* sin setter puede lanzar en modo estricto */ }
            afirmar(prueba.saldo === 100, 'Se ha podido cambiar el saldo con cuenta.saldo = 1000.');
          `,
        },
        {
          descripcion: 'Las cantidades no válidas lanzan un error claro',
          codigo: `
            const prueba = new CuentaBancaria('Luis', 100);
            const mensajeDe = (fn) => { try { fn(); return null; } catch (error) { return error.message; } };
            afirmar(mensajeDe(() => prueba.ingresar(-5)) === 'La cantidad debe ser un número positivo', 'ingresar(-5) debería lanzar "La cantidad debe ser un número positivo".');
            afirmar(mensajeDe(() => prueba.ingresar('10')) === 'La cantidad debe ser un número positivo', 'ingresar("10") (texto) debería lanzar el mismo error.');
            afirmar(mensajeDe(() => prueba.retirar(500)) === 'Saldo insuficiente', 'retirar(500) con 100 € debería lanzar "Saldo insuficiente".');
            afirmar(prueba.saldo === 100, 'Tras los errores, el saldo no debería cambiar.');
          `,
        },
        {
          descripcion: 'La interfaz muestra el saldo y los errores',
          codigo: `
            escribir($('#cantidad'), '40');
            pulsar($('#retirar'));
            afirmar($('#saldo').textContent.trim() === 'Saldo: 60 €', 'Tras retirar 40, #saldo dice ' + JSON.stringify($('#saldo').textContent.trim()) + '.');
            escribir($('#cantidad'), '500');
            pulsar($('#retirar'));
            afirmar($('#mensaje').textContent.includes('Saldo insuficiente'), '#mensaje debería explicar "Saldo insuficiente".');
            afirmar($('#saldo').textContent.trim() === 'Saldo: 60 €', 'Un error no debería cambiar el saldo.');
          `,
        },
      ],
    },
    {
      id: 'herencia',
      titulo: 'Herencia y polimorfismo',
      enunciado: [
        'Ya tienes la clase `Figura`: guarda un `nombre`, su `area()` lanza un error y `describir()` usa `area()`.',
        'Crea `Circulo` (recibe `radio`) y `Rectangulo` (recibe `ancho` y `alto`), que heredan de `Figura` con nombres `"Círculo"` y `"Rectángulo"`. Crea también `Cuadrado` (recibe `lado`), que hereda de `Rectangulo` con nombre `"Cuadrado"`.',
        'Pinta en `#figuras` la descripción de `new Circulo(1)`, `new Rectangulo(2, 3)` y `new Cuadrado(4)`, sin comprobar de qué tipo es cada una: cada figura sabe calcular su área.',
      ],
      html: '<ul id="figuras" class="lista"></ul>',
      css: CSS_LISTA,
      codigoInicial: `${CLASE_FIGURA}

// Escribe Circulo, Rectangulo y Cuadrado.

// Pinta las descripciones en #figuras.
`,
      pistas: [
        "Empieza con `class Circulo extends Figura { constructor(radio) { super('Círculo'); this.radio = radio; } }` y añade `area() { return Math.PI * this.radio ** 2; }`.",
        "`Cuadrado` no necesita su propio `area()`: `class Cuadrado extends Rectangulo { constructor(lado) { super(lado, lado); this.nombre = 'Cuadrado'; } }`.",
        "Pinta recorriendo el array: `[new Circulo(1), new Rectangulo(2, 3), new Cuadrado(4)].forEach((figura) => { … figura.describir() … })`.",
      ],
      solucion: `${CLASE_FIGURA}

class Circulo extends Figura {
  constructor(radio) {
    super('Círculo');
    this.radio = radio;
  }

  area() {
    return Math.PI * this.radio ** 2;
  }
}

class Rectangulo extends Figura {
  constructor(ancho, alto) {
    super('Rectángulo');
    this.ancho = ancho;
    this.alto = alto;
  }

  area() {
    return this.ancho * this.alto;
  }
}

class Cuadrado extends Rectangulo {
  constructor(lado) {
    super(lado, lado);
    this.nombre = 'Cuadrado';
  }
}

const figuras = [new Circulo(1), new Rectangulo(2, 3), new Cuadrado(4)];
const lista = document.querySelector('#figuras');

figuras.forEach((figura) => {
  const li = document.createElement('li');
  li.textContent = figura.describir();
  lista.append(li);
});
`,
      pruebas: [
        {
          descripcion: '`Circulo` y `Rectangulo` calculan su área',
          codigo: `
            afirmar(typeof Circulo === 'function' && typeof Rectangulo === 'function', 'No encuentro las clases Circulo y Rectangulo.');
            afirmar(Math.abs(new Circulo(1).area() - Math.PI) < 1e-9, 'El área de un círculo de radio 1 debería ser π.');
            afirmar(new Rectangulo(2, 3).area() === 6, 'El área de un rectángulo de 2 × 3 debería ser 6.');
          `,
        },
        {
          descripcion: 'Heredan de `Figura` y tienen su nombre',
          codigo: `
            const circulo = new Circulo(1);
            const rectangulo = new Rectangulo(2, 3);
            afirmar(circulo instanceof Figura && rectangulo instanceof Figura, 'Circulo y Rectangulo deben extender Figura.');
            afirmar(circulo.nombre === 'Círculo', 'El nombre del círculo debería ser "Círculo" y es ' + JSON.stringify(circulo.nombre) + '.');
            afirmar(rectangulo.nombre === 'Rectángulo', 'El nombre del rectángulo debería ser "Rectángulo".');
            afirmar(!Object.hasOwn(Circulo.prototype, 'describir'), 'No hace falta repetir describir(): se hereda de Figura.');
          `,
        },
        {
          descripcion: '`Cuadrado` hereda de `Rectangulo`',
          codigo: `
            afirmar(typeof Cuadrado === 'function', 'No encuentro la clase Cuadrado.');
            const cuadrado = new Cuadrado(4);
            afirmar(cuadrado instanceof Rectangulo, 'Cuadrado debe extender Rectangulo.');
            afirmar(cuadrado.area() === 16, 'El área de un cuadrado de lado 4 debería ser 16.');
            afirmar(cuadrado.nombre === 'Cuadrado', 'El nombre debería ser "Cuadrado" y es ' + JSON.stringify(cuadrado.nombre) + '.');
          `,
        },
        {
          descripcion: '`#figuras` muestra las tres descripciones',
          codigo: `
            const esperado = ['Círculo: 3.14 m²', 'Rectángulo: 6.00 m²', 'Cuadrado: 16.00 m²'];
            const textos = textosVisibles('#figuras li');
            afirmar(iguales(textos, esperado), 'La lista muestra ' + JSON.stringify(textos) + '.');
          `,
        },
      ],
    },
    {
      id: 'componente-clase',
      titulo: 'Un componente de interfaz como clase',
      enunciado: [
        'La clase `Contador` controla un contador de la página. Ya guarda su elemento, su valor y su paso, pero falta todo lo demás.',
        'Completa `pintar()`, `incrementar()`, `decrementar()` y `alPulsar(evento)`, que usa `data-accion` del botón pulsado. Hay dos instancias en la página y no deben mezclarse.',
        'Cuidado con `this`: si pasas un método normal a `addEventListener`, dentro `this` será el elemento y no la instancia. Por último, `destruir()` quita el listener para que el contador deje de responder.',
      ],
      html: `${crearContador('contador-a')}${crearContador('contador-b')}`,
      css: CSS_CONTADOR,
      codigoInicial: `class Contador {
  constructor(elemento, { inicial = 0, paso = 1 } = {}) {
    this.elemento = elemento;
    this.valor = inicial;
    this.paso = paso;
    this.elemento.addEventListener('click', this.alPulsar);
    this.pintar();
  }

  alPulsar(evento) {
    // Busca el botón con data-accion y llama a incrementar() o decrementar().
  }

  incrementar() {}

  decrementar() {}

  pintar() {
    // Escribe this.valor en el output .contador__valor.
  }

  destruir() {
    // Quita el listener.
  }
}

const contadorA = new Contador(document.querySelector('#contador-a'));
const contadorB = new Contador(document.querySelector('#contador-b'), { inicial: 10, paso: 5 });
`,
      pistas: [
        "`pintar()` hace `this.elemento.querySelector('.contador__valor').textContent = this.valor;`. `incrementar()` suma `this.paso` y llama a `this.pintar()`.",
        "Convierte el método en una función flecha para fijar `this`: `alPulsar = (evento) => { const boton = evento.target.closest('[data-accion]'); if (!boton) return; … };`.",
        "Como `alPulsar` es siempre la misma función, `destruir()` solo tiene que hacer `this.elemento.removeEventListener('click', this.alPulsar);`.",
      ],
      solucion: `class Contador {
  constructor(elemento, { inicial = 0, paso = 1 } = {}) {
    this.elemento = elemento;
    this.valor = inicial;
    this.paso = paso;
    this.elemento.addEventListener('click', this.alPulsar);
    this.pintar();
  }

  alPulsar = (evento) => {
    const boton = evento.target.closest('[data-accion]');
    if (!boton) return;
    if (boton.dataset.accion === 'sumar') this.incrementar();
    if (boton.dataset.accion === 'restar') this.decrementar();
  };

  incrementar() {
    this.valor += this.paso;
    this.pintar();
  }

  decrementar() {
    this.valor -= this.paso;
    this.pintar();
  }

  pintar() {
    this.elemento.querySelector('.contador__valor').textContent = this.valor;
  }

  destruir() {
    this.elemento.removeEventListener('click', this.alPulsar);
  }
}

const contadorA = new Contador(document.querySelector('#contador-a'));
const contadorB = new Contador(document.querySelector('#contador-b'), { inicial: 10, paso: 5 });
`,
      pruebas: [
        {
          descripcion: 'Cada contador pinta su valor inicial',
          codigo: `
            const valorDe = (id) => $('#' + id + ' .contador__valor').textContent.trim();
            afirmar(valorDe('contador-a') === '0', 'El contador A debería mostrar 0 y muestra ' + JSON.stringify(valorDe('contador-a')) + '.');
            afirmar(valorDe('contador-b') === '10', 'El contador B debería mostrar 10 y muestra ' + JSON.stringify(valorDe('contador-b')) + '.');
          `,
        },
        {
          descripcion: 'Los botones suman y restan su paso sin mezclar contadores',
          codigo: `
            pulsar($('#contador-a [data-accion="sumar"]'));
            pulsar($('#contador-b [data-accion="restar"]'));
            afirmar($('#contador-a .contador__valor').textContent.trim() === '1', 'Tras sumar, A debería mostrar 1. ¿this apunta a la instancia?');
            afirmar($('#contador-b .contador__valor').textContent.trim() === '5', 'Tras restar 5, B debería mostrar 5.');
            afirmar(contadorA.valor === 1 && contadorB.valor === 5, 'La propiedad valor de cada instancia no coincide con lo que se ve.');
          `,
        },
        {
          descripcion: 'Los métodos también se pueden llamar desde código',
          codigo: `
            contadorB.incrementar();
            afirmar($('#contador-b .contador__valor').textContent.trim() === '15', 'contadorB.incrementar() debería mostrar 15.');
          `,
        },
        {
          descripcion: '`destruir()` hace que deje de responder',
          codigo: `
            const sumar = $('#contador-a [data-accion="sumar"]');
            pulsar(sumar);
            afirmar(contadorA.valor === 1, 'Antes de destruirlo, el contador A debería responder al clic.');
            contadorA.destruir();
            pulsar(sumar);
            afirmar(contadorA.valor === 1, 'Tras destruir(), el contador sigue respondiendo. removeEventListener necesita la misma función que addEventListener.');
          `,
        },
      ],
    },
  ],
};

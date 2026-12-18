// Nivel 2: desplegables accesibles.

const HTML_MENU = `
<div class="desplegable" id="desplegable">
  <button type="button" id="boton-menu" class="desplegable__boton" aria-expanded="false" aria-controls="menu">
    Opciones ▾
  </button>
  <ul id="menu" class="desplegable__menu" hidden>
    <li><a href="#perfil">Perfil</a></li>
    <li><a href="#ajustes">Ajustes</a></li>
    <li><a href="#salir">Cerrar sesión</a></li>
  </ul>
</div>`;

const CSS_MENU = `
  .desplegable { position: relative; display: inline-block; }
  .desplegable__menu { position: absolute; top: calc(100% + 0.25rem); left: 0; min-width: 11rem;
    margin: 0; padding: 0.25rem; list-style: none; border-radius: 0.5rem; background: #1b1c1e;
    box-shadow: 0 0 0 1px #2f3031, 0 12px 24px rgb(0 0 0 / 0.5); }
  .desplegable__menu a { display: block; padding: 0.5rem 0.75rem; border-radius: 0.375rem;
    color: #e6e6e6; text-decoration: none; }
  .desplegable__menu a:hover { background: #2f3031; }
  .fuera { margin-top: 10rem; padding: 0.75rem; border: 1px dashed #6a6b6c; border-radius: 0.5rem; }
`;

export const nivelDesplegables = {
  id: 'desplegables',
  titulo: 'Desplegables',
  descripcion: 'Menús que se abren y se cierran bien: con ratón, con teclado y para lectores de pantalla.',
  chuleta: [
    { codigo: "boton.setAttribute('aria-expanded', 'true')", explicacion: 'Indica a los lectores de pantalla que el menú está abierto.' },
    { codigo: "boton.getAttribute('aria-expanded') === 'true'", explicacion: 'Lee el estado actual. Los atributos siempre son texto.' },
    { codigo: 'menu.hidden = true', explicacion: 'Oculta el elemento: equivale al atributo hidden.' },
    { codigo: "document.addEventListener('keydown', fn)", explicacion: 'Escucha teclas en toda la página, por ejemplo Escape.' },
    { codigo: 'contenedor.contains(evento.target)', explicacion: 'Comprueba si el clic ocurrió dentro del desplegable.' },
    { codigo: 'boton.focus()', explicacion: 'Devuelve el foco al botón para que el teclado no se pierda.' },
  ],
  sugerencias: [
    { texto: 'aria-expanded', detalle: 'atributo ARIA' },
    { texto: 'Escape', detalle: "evento.key === 'Escape'" },
    { texto: 'keydown', detalle: 'evento de teclado' },
    { texto: 'click', detalle: 'evento de clic' },
  ],
  ejercicios: [
    {
      id: 'abrir-cerrar',
      titulo: 'Abrir y cerrar el menú',
      enunciado: [
        'Tienes un botón `#boton-menu` y una lista `#menu` que empieza oculta con el atributo `hidden`.',
        'Haz que al pulsar el botón el menú se muestre o se oculte, y que el atributo `aria-expanded` del botón diga siempre si está abierto (`"true"`) o cerrado (`"false"`).',
      ],
      html: HTML_MENU,
      css: CSS_MENU,
      codigoInicial: `const boton = document.querySelector('#boton-menu');
const menu = document.querySelector('#menu');

// Escucha el clic del botón y alterna el menú.
`,
      pistas: [
        "Empieza con `boton.addEventListener('click', () => { ... })`.",
        "Dentro, lee el estado actual: `const abierto = boton.getAttribute('aria-expanded') === 'true';`",
        "Invierte el estado: `menu.hidden = abierto;` y `boton.setAttribute('aria-expanded', String(!abierto));`",
      ],
      solucion: `const boton = document.querySelector('#boton-menu');
const menu = document.querySelector('#menu');

boton.addEventListener('click', () => {
  const abierto = boton.getAttribute('aria-expanded') === 'true';
  boton.setAttribute('aria-expanded', String(!abierto));
  menu.hidden = abierto;
});
`,
      pruebas: [
        {
          descripcion: 'El menú empieza oculto y `aria-expanded` vale `"false"`',
          codigo: `
            afirmar($('#menu').hidden, 'El menú debería empezar oculto.');
            afirmar($('#boton-menu').getAttribute('aria-expanded') === 'false', 'aria-expanded debería empezar en "false".');
          `,
        },
        {
          descripcion: 'Al pulsar el botón, el menú se muestra y `aria-expanded` pasa a `"true"`',
          codigo: `
            pulsar($('#boton-menu'));
            afirmar(!$('#menu').hidden, 'Tras un clic, el menú sigue oculto.');
            afirmar($('#boton-menu').getAttribute('aria-expanded') === 'true', 'Con el menú abierto, aria-expanded debe ser "true".');
          `,
        },
        {
          descripcion: 'Al pulsar otra vez, se vuelve a ocultar',
          codigo: `
            pulsar($('#boton-menu'));
            pulsar($('#boton-menu'));
            afirmar($('#menu').hidden, 'Tras dos clics, el menú debería estar oculto.');
            afirmar($('#boton-menu').getAttribute('aria-expanded') === 'false', 'Con el menú cerrado, aria-expanded debe ser "false".');
          `,
        },
      ],
    },
    {
      id: 'cerrar-escape-fuera',
      titulo: 'Cerrar con Escape y con clic fuera',
      enunciado: [
        'El menú ya se abre y se cierra con su botón. Ahora hazlo cómodo de usar:',
        'Con la tecla `Escape` se cierra y el foco vuelve al botón, para que quien usa el teclado no se pierda.',
        'Un clic fuera de `#desplegable` lo cierra. Un clic dentro del menú no.',
      ],
      html: `${HTML_MENU}
<p class="fuera" id="fuera">Zona de fuera del menú: haz clic aquí para cerrarlo.</p>`,
      css: CSS_MENU,
      codigoInicial: `const desplegable = document.querySelector('#desplegable');
const boton = document.querySelector('#boton-menu');
const menu = document.querySelector('#menu');

function abrir() {
  menu.hidden = false;
  boton.setAttribute('aria-expanded', 'true');
}

function cerrar() {
  menu.hidden = true;
  boton.setAttribute('aria-expanded', 'false');
}

boton.addEventListener('click', () => {
  if (menu.hidden) {
    abrir();
    return;
  }
  cerrar();
});

// 1. Cierra con Escape y devuelve el foco al botón.

// 2. Cierra al hacer clic fuera de #desplegable.
`,
      pistas: [
        "Escucha `keydown` en `document`: así funciona esté donde esté el foco. Comprueba `evento.key === 'Escape'`.",
        'Para el clic fuera, escucha `click` en `document` y usa `desplegable.contains(evento.target)`: si es `true`, el clic fue dentro.',
        'Usa retornos tempranos: `if (evento.key !== \'Escape\' || menu.hidden) return;` y después `cerrar(); boton.focus();`.',
      ],
      solucion: `const desplegable = document.querySelector('#desplegable');
const boton = document.querySelector('#boton-menu');
const menu = document.querySelector('#menu');

function abrir() {
  menu.hidden = false;
  boton.setAttribute('aria-expanded', 'true');
}

function cerrar() {
  menu.hidden = true;
  boton.setAttribute('aria-expanded', 'false');
}

boton.addEventListener('click', () => {
  if (menu.hidden) {
    abrir();
    return;
  }
  cerrar();
});

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || menu.hidden) return;
  cerrar();
  boton.focus();
});

document.addEventListener('click', (evento) => {
  if (desplegable.contains(evento.target)) return;
  cerrar();
});
`,
      pruebas: [
        {
          descripcion: '`Escape` cierra el menú abierto',
          codigo: `
            pulsar($('#boton-menu'));
            pulsarTecla(document, 'Escape');
            afirmar($('#menu').hidden, 'Tras pulsar Escape, el menú sigue abierto.');
            afirmar($('#boton-menu').getAttribute('aria-expanded') === 'false', 'Tras cerrar, aria-expanded debe ser "false".');
          `,
        },
        {
          descripcion: 'Tras `Escape`, el foco vuelve al botón',
          codigo: `
            pulsar($('#boton-menu'));
            pulsarTecla($('#menu a'), 'Escape');
            afirmar(tieneFoco($('#boton-menu')), 'El foco debería volver a #boton-menu con boton.focus().');
          `,
        },
        {
          descripcion: 'Un clic fuera del desplegable lo cierra',
          codigo: `
            pulsar($('#boton-menu'));
            pulsar($('#fuera'));
            afirmar($('#menu').hidden, 'Un clic en #fuera debería cerrar el menú.');
          `,
        },
        {
          descripcion: 'Un clic dentro del menú no lo cierra',
          codigo: `
            pulsar($('#boton-menu'));
            pulsar($('#menu li'));
            afirmar(!$('#menu').hidden, 'Un clic dentro del menú no debería cerrarlo. ¿Usas contains()?');
          `,
        },
      ],
    },
  ],
};

// Nivel 3: acordeones con delegación de eventos y teclado.

const PREGUNTAS = [
  { pregunta: '¿Qué es la delegación de eventos?', respuesta: 'Escuchar en un elemento padre en lugar de en cada hijo.' },
  { pregunta: '¿Para qué sirve aria-controls?', respuesta: 'Relaciona el botón con el panel que abre y cierra.' },
  { pregunta: '¿Por qué un button y no un div?', respuesta: 'Porque ya es enfocable y responde a Enter y Espacio.' },
];

const HTML_ACORDEON = `
<div id="acordeon" class="acordeon">${PREGUNTAS.map(({ pregunta, respuesta }, indice) => `
  <h3 class="acordeon__titulo">
    <button type="button" class="acordeon__boton" id="boton-${indice + 1}" aria-expanded="false" aria-controls="panel-${indice + 1}">
      ${pregunta}
    </button>
  </h3>
  <div id="panel-${indice + 1}" class="acordeon__panel" role="region" aria-labelledby="boton-${indice + 1}" hidden>
    <p>${respuesta}</p>
  </div>`).join('')}
</div>`;

const CSS_ACORDEON = `
  .acordeon { max-width: 32rem; border-radius: 0.75rem; overflow: hidden; box-shadow: 0 0 0 1px #2f3031; }
  .acordeon__titulo { margin: 0; font-size: 1rem; }
  .acordeon__titulo + .acordeon__panel, .acordeon__panel + .acordeon__titulo { border-top: 1px solid #2f3031; }
  .acordeon__titulo:not(:first-child) { border-top: 1px solid #2f3031; }
  .acordeon__boton { width: 100%; padding: 0.875rem 1rem; border-radius: 0; background: #1b1c1e;
    color: #e6e6e6; text-align: left; font-weight: 500; }
  .acordeon__boton[aria-expanded="true"] { background: #452324; color: #ffffff; }
  .acordeon__panel { padding: 0 1rem; background: #07080a; }
`;

export const nivelAcordeones = {
  id: 'acordeones',
  titulo: 'Acordeones',
  descripcion: 'Paneles plegables con un solo listener (delegación de eventos) y navegación completa con teclado.',
  chuleta: [
    { codigo: "evento.target.closest('.acordeon__boton')", explicacion: 'Encuentra el botón aunque se pulse en un elemento hijo. Si no hay, devuelve null.' },
    { codigo: "document.getElementById(boton.getAttribute('aria-controls'))", explicacion: 'Obtiene el panel asociado al botón.' },
    { codigo: "[...acordeon.querySelectorAll('.acordeon__boton')]", explicacion: 'Convierte el NodeList en un array para usar indexOf, filter…' },
    { codigo: "botones.filter((otro) => otro !== boton)", explicacion: 'Todos los botones menos el actual.' },
    { codigo: 'evento.preventDefault()', explicacion: 'Evita que las flechas desplacen la página.' },
    { codigo: '(indice + 1) % total', explicacion: 'Avanza y vuelve al principio al llegar al final.' },
  ],
  sugerencias: [
    { texto: 'aria-expanded', detalle: 'atributo ARIA' },
    { texto: 'aria-controls', detalle: 'id del panel' },
    { texto: 'ArrowDown', detalle: 'evento.key' },
    { texto: 'ArrowUp', detalle: 'evento.key' },
    { texto: 'Home', detalle: 'evento.key' },
    { texto: 'End', detalle: 'evento.key' },
    { texto: 'keydown', detalle: 'evento de teclado' },
  ],
  ejercicios: [
    {
      id: 'acordeon-basico',
      titulo: 'Acordeón con delegación de eventos',
      enunciado: [
        'Cada pregunta es un botón `.acordeon__boton` que controla el panel cuyo id está en su `aria-controls`.',
        'Usa un único listener en `#acordeon` (delegación de eventos) para abrir y cerrar cada panel de forma independiente, actualizando `aria-expanded`.',
        'Las pruebas añadirán una pregunta nueva después de cargar tu código: si usas delegación, funcionará sin hacer nada más.',
      ],
      html: HTML_ACORDEON,
      css: CSS_ACORDEON,
      codigoInicial: `const acordeon = document.querySelector('#acordeon');

// Un único listener en el contenedor.
acordeon.addEventListener('click', (evento) => {
  // ¿Se hizo clic en un botón del acordeón (o dentro de él)?
});
`,
      pistas: [
        "Usa `evento.target.closest('.acordeon__boton')` para encontrar el botón. Si es `null`, sal con `return`.",
        "El panel es `document.getElementById(boton.getAttribute('aria-controls'))`.",
        "Calcula `const abierto = boton.getAttribute('aria-expanded') === 'true'` y luego invierte `aria-expanded` y `panel.hidden`.",
      ],
      solucion: `const acordeon = document.querySelector('#acordeon');

acordeon.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.acordeon__boton');
  if (!boton) return;

  const panel = document.getElementById(boton.getAttribute('aria-controls'));
  const abierto = boton.getAttribute('aria-expanded') === 'true';

  boton.setAttribute('aria-expanded', String(!abierto));
  panel.hidden = abierto;
});
`,
      pruebas: [
        {
          descripcion: 'Pulsar la primera pregunta abre su panel',
          codigo: `
            pulsar($('#boton-1'));
            afirmar(!$('#panel-1').hidden, 'El panel 1 sigue oculto tras pulsar su botón.');
            afirmar($('#boton-1').getAttribute('aria-expanded') === 'true', 'aria-expanded del botón 1 debería ser "true".');
          `,
        },
        {
          descripcion: 'Los paneles se abren de forma independiente',
          codigo: `
            pulsar($('#boton-1'));
            pulsar($('#boton-2'));
            afirmar(!$('#panel-1').hidden && !$('#panel-2').hidden, 'Los paneles 1 y 2 deberían estar abiertos a la vez.');
          `,
        },
        {
          descripcion: 'Pulsar una pregunta abierta la cierra',
          codigo: `
            pulsar($('#boton-1'));
            pulsar($('#boton-1'));
            afirmar($('#panel-1').hidden, 'El panel 1 debería cerrarse con el segundo clic.');
            afirmar($('#boton-1').getAttribute('aria-expanded') === 'false', 'aria-expanded debería volver a "false".');
          `,
        },
        {
          descripcion: 'Funciona con preguntas añadidas después (delegación)',
          codigo: `
            const plantilla = document.createElement('template');
            plantilla.innerHTML = '<h3 class="acordeon__titulo"><button type="button" class="acordeon__boton" id="boton-nuevo" aria-expanded="false" aria-controls="panel-nuevo">Nueva</button></h3><div id="panel-nuevo" class="acordeon__panel" hidden><p>Nueva respuesta</p></div>';
            $('#acordeon').append(plantilla.content);
            pulsar($('#boton-nuevo'));
            afirmar(!$('#panel-nuevo').hidden, 'La pregunta nueva no se abrió: ¿has puesto un listener en cada botón en vez de uno en #acordeon?');
          `,
        },
      ],
    },
    {
      id: 'acordeon-exclusivo',
      titulo: 'Uno abierto a la vez y teclado',
      enunciado: [
        'Ahora, al abrir un panel, los demás se cierran (acordeón exclusivo).',
        'Además, con el foco en una pregunta: `ArrowDown` lleva el foco a la siguiente y `ArrowUp` a la anterior (ambas dan la vuelta), `Home` a la primera y `End` a la última. Las flechas no deben desplazar la página.',
      ],
      html: HTML_ACORDEON,
      css: CSS_ACORDEON,
      codigoInicial: `const acordeon = document.querySelector('#acordeon');
const botones = [...acordeon.querySelectorAll('.acordeon__boton')];

function obtenerPanel(boton) {
  return document.getElementById(boton.getAttribute('aria-controls'));
}

function ponerEstado(boton, abierto) {
  boton.setAttribute('aria-expanded', String(abierto));
  obtenerPanel(boton).hidden = !abierto;
}

acordeon.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.acordeon__boton');
  if (!boton) return;

  const abierto = boton.getAttribute('aria-expanded') === 'true';
  // 1. Cierra los demás paneles antes de cambiar este.
  ponerEstado(boton, !abierto);
});

acordeon.addEventListener('keydown', (evento) => {
  // 2. Mueve el foco con ArrowDown, ArrowUp, Home y End.
});
`,
      pistas: [
        'Para cerrar los demás: `botones.filter((otro) => otro !== boton).forEach((otro) => ponerEstado(otro, false));`',
        'En el keydown, busca el índice del botón actual con `botones.indexOf(boton)` y calcula el índice de destino según `evento.key`.',
        'Escribe una función pura `calcularDestino(tecla, indice, ultimo)` que devuelva el nuevo índice o `null`. Si no es `null`: `evento.preventDefault(); botones[destino].focus();`',
      ],
      solucion: `const acordeon = document.querySelector('#acordeon');
const botones = [...acordeon.querySelectorAll('.acordeon__boton')];

function obtenerPanel(boton) {
  return document.getElementById(boton.getAttribute('aria-controls'));
}

function ponerEstado(boton, abierto) {
  boton.setAttribute('aria-expanded', String(abierto));
  obtenerPanel(boton).hidden = !abierto;
}

acordeon.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.acordeon__boton');
  if (!boton) return;

  const abierto = boton.getAttribute('aria-expanded') === 'true';
  botones.filter((otro) => otro !== boton).forEach((otro) => ponerEstado(otro, false));
  ponerEstado(boton, !abierto);
});

function calcularDestino(tecla, indice, ultimo) {
  if (tecla === 'ArrowDown') return indice === ultimo ? 0 : indice + 1;
  if (tecla === 'ArrowUp') return indice === 0 ? ultimo : indice - 1;
  if (tecla === 'Home') return 0;
  if (tecla === 'End') return ultimo;
  return null;
}

acordeon.addEventListener('keydown', (evento) => {
  const boton = evento.target.closest('.acordeon__boton');
  if (!boton) return;

  const destino = calcularDestino(evento.key, botones.indexOf(boton), botones.length - 1);
  if (destino === null) return;

  evento.preventDefault();
  botones[destino].focus();
});
`,
      pruebas: [
        {
          descripcion: 'Abrir un panel cierra los demás',
          codigo: `
            pulsar($('#boton-1'));
            pulsar($('#boton-2'));
            afirmar($('#panel-1').hidden, 'El panel 1 debería cerrarse al abrir el 2.');
            afirmar($('#boton-1').getAttribute('aria-expanded') === 'false', 'aria-expanded del botón 1 debería ser "false".');
            afirmar(!$('#panel-2').hidden, 'El panel 2 debería estar abierto.');
          `,
        },
        {
          descripcion: 'Pulsar el panel abierto lo cierra',
          codigo: `
            pulsar($('#boton-2'));
            pulsar($('#boton-2'));
            afirmar($('#panel-2').hidden, 'El panel 2 debería cerrarse con el segundo clic.');
          `,
        },
        {
          descripcion: '`ArrowDown` lleva a la siguiente pregunta y da la vuelta',
          codigo: `
            pulsarTecla($('#boton-1'), 'ArrowDown');
            afirmar(tieneFoco($('#boton-2')), 'Desde la 1, ArrowDown debería enfocar la 2.');
            pulsarTecla($('#boton-3'), 'ArrowDown');
            afirmar(tieneFoco($('#boton-1')), 'Desde la última, ArrowDown debería volver a la primera.');
          `,
        },
        {
          descripcion: '`ArrowUp` lleva a la anterior y da la vuelta',
          codigo: `
            pulsarTecla($('#boton-2'), 'ArrowUp');
            afirmar(tieneFoco($('#boton-1')), 'Desde la 2, ArrowUp debería enfocar la 1.');
            pulsarTecla($('#boton-1'), 'ArrowUp');
            afirmar(tieneFoco($('#boton-3')), 'Desde la primera, ArrowUp debería ir a la última.');
          `,
        },
        {
          descripcion: '`Home` y `End` van a la primera y a la última',
          codigo: `
            pulsarTecla($('#boton-2'), 'End');
            afirmar(tieneFoco($('#boton-3')), 'End debería enfocar la última pregunta.');
            pulsarTecla($('#boton-2'), 'Home');
            afirmar(tieneFoco($('#boton-1')), 'Home debería enfocar la primera pregunta.');
          `,
        },
        {
          descripcion: 'Las flechas no desplazan la página (`preventDefault`)',
          codigo: `
            const evento = pulsarTecla($('#boton-1'), 'ArrowDown');
            afirmar(evento.defaultPrevented, 'Llama a evento.preventDefault() cuando gestiones una tecla.');
          `,
        },
      ],
    },
  ],
};

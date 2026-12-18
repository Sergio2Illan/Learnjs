// Nivel 8: formularios con validación accesible y envío asíncrono contra un servidor simulado.

const CSS_FORMULARIOS = `
  form { display: grid; gap: 0.25rem; max-width: 22rem; }
  label { margin-top: 0.5rem; }
  input { padding: 0.5rem 0.625rem; border: 1px solid #5a5a5c; border-radius: 0.375rem; background: #111; color: inherit; font: inherit; }
  input[aria-invalid="true"] { border-color: #ff6b6b; }
  .error { min-height: 1.25em; margin: 0; color: #ff8f8f; font-size: 0.875rem; }
  .estado { min-height: 1.5em; margin: 0.75rem 0 0; color: #9c9c9d; }
  button { justify-self: start; margin-top: 0.75rem; }
`;

// Los mensajes de error van en un párrafo enlazado con aria-describedby para que el lector de pantalla los lea con el campo.
const CAMPOS_REGISTRO = `
    <label for="email">Email</label>
    <input id="email" name="email" type="email" required aria-describedby="error-email">
    <p id="error-email" class="error" aria-live="polite"></p>

    <label for="contrasena">Contraseña</label>
    <input id="contrasena" name="contrasena" type="password" required pattern=".{8,}" data-error-patron="Mínimo 8 caracteres" aria-describedby="error-contrasena">
    <p id="error-contrasena" class="error" aria-live="polite"></p>`;

const CAMPO_CONFIRMAR = `
    <label for="confirmar">Repite la contraseña</label>
    <input id="confirmar" name="confirmar" type="password" required aria-describedby="error-confirmar">
    <p id="error-confirmar" class="error" aria-live="polite"></p>`;

// El servidor vive en el HTML para que las pruebas puedan observar cada envío.
const API_REGISTRO = `
  <script>
    const EMAILS_OCUPADOS = ['ana@correo.es'];
    const api = {
      retardo: 120,
      llamadas: [],
      registrar(datos) {
        api.llamadas.push(datos);
        return new Promise((resolver, rechazar) => {
          setTimeout(() => {
            if (EMAILS_OCUPADOS.includes(datos.email)) rechazar(new Error('Ese email ya está registrado'));
            else resolver({ id: api.llamadas.length });
          }, api.retardo);
        });
      },
    };
  </script>`;

// Solución del ejercicio 1, que los siguientes dan ya hecha.
const MENSAJE_DE_ERROR = `function mensajeDeError(campo) {
  const { validity } = campo;
  if (validity.valueMissing) return 'Este campo es obligatorio';
  if (validity.typeMismatch) return 'Escribe un email válido';
  if (validity.patternMismatch) return campo.dataset.errorPatron;
  if (validity.customError) return campo.validationMessage;
  return '';
}

function mostrarError(campo) {
  const mensaje = mensajeDeError(campo);
  document.getElementById(campo.getAttribute('aria-describedby')).textContent = mensaje;
  if (mensaje) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
  return mensaje === '';
}`;

// Las pruebas esperan a que ocurra algo en vez de un tiempo fijo: el navegador ralentiza los temporizadores en segundo plano.
const HASTA = 'const hasta = async (condicion) => { for (let intento = 0; intento < 30 && !condicion(); intento += 1) await esperar(100); };';

export const nivelFormularios = {
  id: 'formularios',
  titulo: 'Formularios con validación',
  descripcion: 'Formularios que ayudan en vez de regañar: validación nativa, errores accesibles, validar en el momento justo y enviar al servidor sin envíos dobles.',
  chuleta: [
    { codigo: '<form novalidate>', explicacion: 'Desactiva las burbujas del navegador para mostrar tus propios mensajes, pero la validación sigue funcionando.' },
    { codigo: 'campo.validity.valueMissing', explicacion: 'true si es obligatorio (required) y está vacío. También: typeMismatch, patternMismatch, customError.' },
    { codigo: 'formulario.checkValidity()', explicacion: 'true si todos los campos son válidos.' },
    { codigo: "campo.setCustomValidity('Mensaje')", explicacion: "Marca el campo como inválido con tu mensaje. Con '' vuelve a ser válido." },
    { codigo: "campo.setAttribute('aria-invalid', 'true')", explicacion: 'Avisa al lector de pantalla de que el campo tiene un error.' },
    { codigo: "campo.getAttribute('aria-describedby')", explicacion: 'El id del párrafo que describe el campo; ahí va el mensaje de error.' },
    { codigo: "formulario.addEventListener('focusout', …)", explicacion: 'Como blur, pero burbujea: un solo listener para todos los campos.' },
    { codigo: 'Object.fromEntries(new FormData(formulario))', explicacion: 'Convierte el formulario en un objeto { name: valor }.' },
  ],
  sugerencias: [
    { texto: 'validity', detalle: 'campo.validity' },
    { texto: 'valueMissing', detalle: 'required y vacío' },
    { texto: 'typeMismatch', detalle: 'el valor no encaja con el type' },
    { texto: 'patternMismatch', detalle: 'no cumple el pattern' },
    { texto: 'customError', detalle: 'hay un setCustomValidity' },
    { texto: 'setCustomValidity', detalle: "campo.setCustomValidity('…')" },
    { texto: 'validationMessage', detalle: 'mensaje del error actual' },
    { texto: 'checkValidity', detalle: 'formulario.checkValidity()' },
    { texto: 'aria-invalid', detalle: "setAttribute('aria-invalid', 'true')" },
    { texto: 'aria-describedby', detalle: 'id del mensaje de error' },
    { texto: 'focusout', detalle: 'blur que burbujea' },
    { texto: 'FormData', detalle: 'new FormData(formulario)' },
    { texto: 'fromEntries', detalle: 'Object.fromEntries(…)' },
    { texto: 'preventDefault', detalle: 'evento.preventDefault()' },
    { texto: 'registrar', detalle: 'api.registrar(datos)' },
  ],
  ejercicios: [
    {
      id: 'validar-campos',
      titulo: 'Validación nativa y errores accesibles',
      enunciado: [
        'El formulario tiene `novalidate`: el navegador sigue comprobando `required`, `type="email"` y `pattern`, pero los mensajes los pones tú.',
        'Escribe `mensajeDeError(campo)`. Devuelve `Este campo es obligatorio` si falta el valor, `Escribe un email válido` si el email no tiene buen formato, el texto de `data-error-patron` si no cumple el `pattern`, y `\'\'` si es válido. Usa `campo.validity`.',
        'Escribe `mostrarError(campo)`. Escribe el mensaje en el párrafo que indica `aria-describedby`, pone `aria-invalid="true"` si hay error (y lo quita si no) y devuelve `true` si el campo es válido.',
        'Al enviar: evita la recarga, comprueba todos los campos y, si alguno falla, pon el foco en el primero con error. Si todo está bien, `#estado` dice `Cuenta creada`.',
      ],
      html: `
  <form id="registro" novalidate>
    ${CAMPOS_REGISTRO}
    <button type="submit" id="crear">Crear cuenta</button>
  </form>
  <p id="estado" class="estado" aria-live="polite"></p>`,
      css: CSS_FORMULARIOS,
      codigoInicial: `const formulario = document.querySelector('#registro');
const estado = document.querySelector('#estado');

function mensajeDeError(campo) {
  // Mira campo.validity y devuelve el mensaje adecuado o ''.
}

function mostrarError(campo) {
  // Pinta el mensaje, marca aria-invalid y devuelve si es válido.
}

formulario.addEventListener('submit', (evento) => {
  // Evita la recarga, valida todos los campos y enfoca el primero con error.
});
`,
      pistas: [
        "Primero lo que falta, luego el formato: `if (campo.validity.valueMissing) return 'Este campo es obligatorio';`, después `typeMismatch` y `patternMismatch` (este devuelve `campo.dataset.errorPatron`).",
        "El párrafo del error: `document.getElementById(campo.getAttribute('aria-describedby'))`. Para el atributo: `campo.setAttribute('aria-invalid', 'true')` o `campo.removeAttribute('aria-invalid')`.",
        "En el submit: `const campos = [...formulario.elements].filter((elemento) => elemento.tagName === 'INPUT'); const validos = campos.map(mostrarError);` y luego `const primero = campos[validos.indexOf(false)];`. Si existe, `primero.focus()`.",
      ],
      solucion: `const formulario = document.querySelector('#registro');
const estado = document.querySelector('#estado');

${MENSAJE_DE_ERROR}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const campos = [...formulario.elements].filter((elemento) => elemento.tagName === 'INPUT');
  const validos = campos.map(mostrarError);
  const primeroConError = campos[validos.indexOf(false)];
  if (primeroConError) {
    estado.textContent = '';
    primeroConError.focus();
    return;
  }
  estado.textContent = 'Cuenta creada';
});
`,
      pruebas: [
        {
          descripcion: '`mensajeDeError` detecta los tres tipos de error',
          codigo: `
            afirmar(typeof mensajeDeError === 'function', 'No encuentro la función mensajeDeError.');
            const email = $('#email');
            const contrasena = $('#contrasena');
            email.value = '';
            afirmar(mensajeDeError(email) === 'Este campo es obligatorio', 'Con el email vacío obtengo ' + JSON.stringify(mensajeDeError(email)) + '.');
            email.value = 'ana';
            afirmar(mensajeDeError(email) === 'Escribe un email válido', 'Con "ana" obtengo ' + JSON.stringify(mensajeDeError(email)) + '.');
            contrasena.value = 'corta';
            afirmar(mensajeDeError(contrasena) === 'Mínimo 8 caracteres', 'Con una contraseña de 5 letras obtengo ' + JSON.stringify(mensajeDeError(contrasena)) + '. Lee el texto de data-error-patron.');
          `,
        },
        {
          descripcion: 'Si el campo es válido, devuelve una cadena vacía',
          codigo: `
            $('#email').value = 'ana@correo.es';
            $('#contrasena').value = 'secreta123';
            afirmar(mensajeDeError($('#email')) === '', 'Un email correcto debería devolver "".');
            afirmar(mensajeDeError($('#contrasena')) === '', 'Una contraseña de 10 letras debería devolver "".');
          `,
        },
        {
          descripcion: '`mostrarError` pinta el mensaje y marca `aria-invalid`',
          codigo: `
            afirmar(typeof mostrarError === 'function', 'No encuentro la función mostrarError.');
            const email = $('#email');
            email.value = 'ana';
            const valido = mostrarError(email);
            afirmar(valido === false, 'Con un error, mostrarError debería devolver false.');
            afirmar($('#error-email').textContent.trim() === 'Escribe un email válido', '#error-email dice ' + JSON.stringify($('#error-email').textContent.trim()) + '.');
            afirmar(email.getAttribute('aria-invalid') === 'true', 'El campo debería tener aria-invalid="true".');
            email.value = 'ana@correo.es';
            afirmar(mostrarError(email) === true, 'Corregido, mostrarError debería devolver true.');
            afirmar($('#error-email').textContent.trim() === '', 'Al corregirlo, el mensaje debería borrarse.');
            afirmar(!email.hasAttribute('aria-invalid'), 'Al corregirlo, quita aria-invalid.');
          `,
        },
        {
          descripcion: 'Enviar vacío muestra los errores y enfoca el primero',
          codigo: `
            pulsar($('#crear'));
            afirmar($('#error-email').textContent.trim() === 'Este campo es obligatorio', 'Tras enviar vacío, #error-email dice ' + JSON.stringify($('#error-email').textContent.trim()) + '.');
            afirmar($('#error-contrasena').textContent.trim() === 'Este campo es obligatorio', 'Tras enviar vacío, también debería avisar en la contraseña.');
            afirmar(tieneFoco($('#email')), 'El foco debería ir al primer campo con error (#email).');
            afirmar($('#estado').textContent.trim() !== 'Cuenta creada', 'Con errores no debería decir "Cuenta creada".');
          `,
        },
        {
          descripcion: 'Si solo falla la contraseña, el foco va a ella',
          codigo: `
            $('#email').value = 'ana@correo.es';
            $('#contrasena').value = 'corta';
            pulsar($('#crear'));
            afirmar(tieneFoco($('#contrasena')), 'El foco debería ir a #contrasena, el primer campo con error.');
          `,
        },
        {
          descripcion: 'Con todo correcto dice «Cuenta creada»',
          codigo: `
            $('#email').value = 'ana@correo.es';
            $('#contrasena').value = 'secreta123';
            pulsar($('#crear'));
            afirmar($('#estado').textContent.trim() === 'Cuenta creada', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '. ¿Has evitado la recarga con preventDefault?');
          `,
        },
      ],
    },
    {
      id: 'momento-justo',
      titulo: 'Validar en el momento justo',
      enunciado: [
        'Regañar mientras alguien aún escribe molesta. Ya tienes `mensajeDeError` y `mostrarError` del ejercicio anterior; ahora decide **cuándo** se llaman.',
        'Al salir de un campo (`focusout`, un solo listener en el formulario), muestra su error y márcalo con `data-tocado`. Mientras se escribe (`input`), vuelve a validar solo los campos ya tocados: así el error desaparece en cuanto se corrige, pero no aparece antes de tiempo.',
        'Escribe `comprobarCoincidencia()`: si `#confirmar` no coincide con `#contrasena`, le pone el error personalizado `Las contraseñas no coinciden` con `setCustomValidity`; si coincide, lo quita. Llámala en cada `input`, antes de validar.',
      ],
      html: `
  <form id="registro" novalidate>
    ${CAMPOS_REGISTRO}
    ${CAMPO_CONFIRMAR}
    <button type="submit" id="crear">Crear cuenta</button>
  </form>`,
      css: CSS_FORMULARIOS,
      codigoInicial: `const formulario = document.querySelector('#registro');
const contrasena = document.querySelector('#contrasena');
const confirmar = document.querySelector('#confirmar');

${MENSAJE_DE_ERROR}

function comprobarCoincidencia() {
  // setCustomValidity con el mensaje o con ''.
}

// focusout: muestra el error y marca el campo como tocado.

// input: comprueba la coincidencia y revalida los campos tocados.
`,
      pistas: [
        "Un solo listener para todos: `formulario.addEventListener('focusout', (evento) => { evento.target.dataset.tocado = 'true'; mostrarError(evento.target); });`. Comprueba antes que `evento.target` sea un `INPUT`.",
        "`confirmar.setCustomValidity(confirmar.value === contrasena.value ? '' : 'Las contraseñas no coinciden');`. `mensajeDeError` ya devuelve ese texto gracias a `validity.customError`.",
        "En `input`, el campo que cambia puede afectar a otro (la contraseña cambia si coincide `#confirmar`): después de `comprobarCoincidencia()`, recorre los campos con `formulario.querySelectorAll('[data-tocado]')` y llama a `mostrarError` en cada uno.",
      ],
      solucion: `const formulario = document.querySelector('#registro');
const contrasena = document.querySelector('#contrasena');
const confirmar = document.querySelector('#confirmar');

${MENSAJE_DE_ERROR}

function comprobarCoincidencia() {
  const coinciden = confirmar.value === contrasena.value;
  confirmar.setCustomValidity(coinciden ? '' : 'Las contraseñas no coinciden');
}

formulario.addEventListener('focusout', (evento) => {
  const campo = evento.target;
  if (campo.tagName !== 'INPUT') return;
  campo.dataset.tocado = 'true';
  mostrarError(campo);
});

formulario.addEventListener('input', () => {
  comprobarCoincidencia();
  formulario.querySelectorAll('[data-tocado]').forEach(mostrarError);
});
`,
      pruebas: [
        {
          descripcion: 'Mientras escribes por primera vez no sale el error',
          codigo: `
            escribir($('#email'), 'ana');
            afirmar($('#error-email').textContent.trim() === '', 'Al escribir sin haber salido del campo no debería haber error. Dice ' + JSON.stringify($('#error-email').textContent.trim()) + '.');
            afirmar(!$('#email').hasAttribute('aria-invalid'), 'Aún no debería tener aria-invalid.');
          `,
        },
        {
          descripcion: 'Al salir del campo aparece su error',
          codigo: `
            escribir($('#email'), 'ana');
            $('#email').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
            afirmar($('#error-email').textContent.trim() === 'Escribe un email válido', 'Tras salir del campo, #error-email dice ' + JSON.stringify($('#error-email').textContent.trim()) + '.');
            afirmar($('#email').dataset.tocado !== undefined, 'El campo debería quedar marcado con data-tocado.');
          `,
        },
        {
          descripcion: 'Un campo tocado se corrige en cuanto escribes bien',
          codigo: `
            escribir($('#email'), 'ana');
            $('#email').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
            escribir($('#email'), 'ana@correo.es');
            afirmar($('#error-email').textContent.trim() === '', 'Al corregir el email, el error debería borrarse sin esperar a salir del campo.');
            afirmar(!$('#email').hasAttribute('aria-invalid'), 'Al corregirlo, quita aria-invalid.');
          `,
        },
        {
          descripcion: 'Avisa si las contraseñas no coinciden',
          codigo: `
            afirmar(typeof comprobarCoincidencia === 'function', 'No encuentro la función comprobarCoincidencia.');
            escribir($('#contrasena'), 'secreta123');
            escribir($('#confirmar'), 'secreta12');
            $('#confirmar').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
            afirmar($('#error-confirmar').textContent.trim() === 'Las contraseñas no coinciden', '#error-confirmar dice ' + JSON.stringify($('#error-confirmar').textContent.trim()) + '.');
          `,
        },
        {
          descripcion: 'Si cambias la primera contraseña para que coincida, el error se va',
          codigo: `
            escribir($('#contrasena'), 'secreta123');
            escribir($('#confirmar'), 'secreta12');
            $('#confirmar').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
            escribir($('#contrasena'), 'secreta12');
            afirmar($('#error-confirmar').textContent.trim() === '', 'Al cambiar #contrasena para que coincida, el error de #confirmar debería desaparecer. Dice ' + JSON.stringify($('#error-confirmar').textContent.trim()) + '.');
            afirmar($('#confirmar').validity.valid, '#confirmar debería volver a ser válido (setCustomValidity con "").');
          `,
        },
      ],
    },
    {
      id: 'envio-asincrono',
      titulo: 'Enviar al servidor sin envíos dobles',
      enunciado: [
        'La página tiene un servidor simulado: `api.registrar(datos)` tarda un poco y se cumple, o se rechaza con `Ese email ya está registrado` si el email es `ana@correo.es`.',
        'Escribe `async function enviar(evento)`: evita la recarga y, si `formulario.checkValidity()` es `false`, no envía nada. Si es válido, desactiva `#crear`, pon `Enviando…` en `#estado` y manda `Object.fromEntries(new FormData(formulario))`.',
        'Si va bien: `#estado` dice `Cuenta creada` y el formulario se vacía con `reset()`. Si falla: el mensaje va a `#error-email`, el email se marca con `aria-invalid` y recibe el foco, y `#estado` se vacía. Pase lo que pase, el botón se reactiva.',
      ],
      html: `
  <form id="registro" novalidate>
    ${CAMPOS_REGISTRO}
    <button type="submit" id="crear">Crear cuenta</button>
  </form>
  <p id="estado" class="estado" aria-live="polite"></p>
  ${API_REGISTRO}`,
      css: CSS_FORMULARIOS,
      codigoInicial: `const formulario = document.querySelector('#registro');
const boton = document.querySelector('#crear');
const estado = document.querySelector('#estado');
const email = document.querySelector('#email');
const errorEmail = document.querySelector('#error-email');

async function enviar(evento) {
  // preventDefault y, si no es válido, sal.
  // Desactiva el botón y avisa.
  // try: await api.registrar(datos). catch: muestra el error en el email.
  // finally: reactiva el botón.
}

formulario.addEventListener('submit', enviar);
`,
      pistas: [
        "Al principio: `evento.preventDefault(); if (!formulario.checkValidity()) return;`. Después `boton.disabled = true; estado.textContent = 'Enviando…';`. Un botón desactivado no puede volver a enviar: así se evita el doble envío.",
        "Los datos: `const datos = Object.fromEntries(new FormData(formulario));` (usa el atributo `name` de cada campo). Luego `await api.registrar(datos); estado.textContent = 'Cuenta creada'; formulario.reset();`.",
        "En el `catch (error)`: `estado.textContent = ''; errorEmail.textContent = error.message; email.setAttribute('aria-invalid', 'true'); email.focus();`. En `finally`: `boton.disabled = false;`.",
      ],
      solucion: `const formulario = document.querySelector('#registro');
const boton = document.querySelector('#crear');
const estado = document.querySelector('#estado');
const email = document.querySelector('#email');
const errorEmail = document.querySelector('#error-email');

async function enviar(evento) {
  evento.preventDefault();
  if (!formulario.checkValidity()) return;

  boton.disabled = true;
  estado.textContent = 'Enviando…';
  try {
    const datos = Object.fromEntries(new FormData(formulario));
    await api.registrar(datos);
    estado.textContent = 'Cuenta creada';
    formulario.reset();
  } catch (error) {
    estado.textContent = '';
    errorEmail.textContent = error.message;
    email.setAttribute('aria-invalid', 'true');
    email.focus();
  } finally {
    boton.disabled = false;
  }
}

formulario.addEventListener('submit', enviar);
`,
      pruebas: [
        {
          descripcion: 'Si el formulario no es válido, no envía nada',
          codigo: `
            pulsar($('#crear'));
            await esperar(50);
            afirmar(api.llamadas.length === 0, 'Con el formulario vacío se llamó ' + api.llamadas.length + ' vez/veces a api.registrar. Comprueba checkValidity() antes.');
          `,
        },
        {
          descripcion: 'Envía los datos del formulario',
          codigo: `
            $('#email').value = 'luis@correo.es';
            $('#contrasena').value = 'secreta123';
            pulsar($('#crear'));
            ${HASTA}
            await hasta(() => api.llamadas.length > 0 && !$('#crear').disabled);
            afirmar(api.llamadas.length === 1, 'Esperaba 1 llamada a api.registrar y hubo ' + api.llamadas.length + '.');
            afirmar(iguales(api.llamadas[0], { email: 'luis@correo.es', contrasena: 'secreta123' }), 'Se envió ' + JSON.stringify(api.llamadas[0]) + '. Usa Object.fromEntries(new FormData(formulario)).');
          `,
        },
        {
          descripcion: 'Mientras envía, desactiva el botón y no permite un segundo envío',
          codigo: `
            $('#email').value = 'luis@correo.es';
            $('#contrasena').value = 'secreta123';
            pulsar($('#crear'));
            afirmar($('#crear').disabled, 'El botón debería desactivarse mientras envía.');
            afirmar($('#estado').textContent.trim() === 'Enviando…', '#estado debería decir "Enviando…".');
            pulsar($('#crear'));
            ${HASTA}
            await hasta(() => api.llamadas.length > 0 && !$('#crear').disabled);
            afirmar(api.llamadas.length === 1, 'Dos clics seguidos hicieron ' + api.llamadas.length + ' envíos. Debería ser 1.');
          `,
        },
        {
          descripcion: 'Si va bien, confirma y vacía el formulario',
          codigo: `
            $('#email').value = 'luis@correo.es';
            $('#contrasena').value = 'secreta123';
            pulsar($('#crear'));
            ${HASTA}
            await hasta(() => api.llamadas.length > 0 && !$('#crear').disabled);
            afirmar($('#estado').textContent.trim() === 'Cuenta creada', '#estado dice ' + JSON.stringify($('#estado').textContent.trim()) + '.');
            afirmar($('#email').value === '', 'El formulario debería vaciarse con reset().');
            afirmar(!$('#crear').disabled, 'El botón debería volver a estar activo.');
          `,
        },
        {
          descripcion: 'Si el servidor rechaza, explica el error en el email',
          codigo: `
            $('#email').value = 'ana@correo.es';
            $('#contrasena').value = 'secreta123';
            pulsar($('#crear'));
            ${HASTA}
            await hasta(() => api.llamadas.length > 0 && !$('#crear').disabled);
            afirmar($('#error-email').textContent.trim() === 'Ese email ya está registrado', '#error-email dice ' + JSON.stringify($('#error-email').textContent.trim()) + '.');
            afirmar($('#email').getAttribute('aria-invalid') === 'true', 'El email debería marcarse con aria-invalid="true".');
            afirmar(tieneFoco($('#email')), 'El foco debería ir al email para corregirlo.');
            afirmar($('#estado').textContent.trim() === '', '#estado debería quedar vacío.');
            afirmar(!$('#crear').disabled, 'Tras el error, el botón también se reactiva (finally).');
          `,
        },
      ],
    },
  ],
};

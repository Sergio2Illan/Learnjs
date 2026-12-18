// Ayudantes para crear nodos sin usar innerHTML (los datos nunca se interpretan como HTML).

const PATRON_CODIGO_EN_LINEA = /`([^`]+)`/;

/**
 * Crea un elemento con atributos e hijos.
 * Atributos especiales: `texto` (textContent) y `clase` (className).
 * Un valor `true` crea un atributo booleano; `false`, `null` o `undefined` lo omiten.
 */
export function crear(etiqueta, atributos = {}, hijos = []) {
  const elemento = document.createElement(etiqueta);

  Object.entries(atributos).forEach(([nombre, valor]) => {
    if (valor === false || valor === null || valor === undefined) return;
    if (nombre === 'texto') {
      elemento.textContent = valor;
      return;
    }
    if (nombre === 'clase') {
      elemento.className = valor;
      return;
    }
    elemento.setAttribute(nombre, valor === true ? '' : String(valor));
  });

  const listaHijos = Array.isArray(hijos) ? hijos : [hijos];
  elemento.append(...listaHijos.filter((hijo) => hijo !== null && hijo !== undefined && hijo !== false));
  return elemento;
}

/** Convierte «texto con `código`» en nodos de texto y <code>. */
export function textoConCodigo(texto) {
  const fragmento = document.createDocumentFragment();
  // split con un grupo de captura deja el código en las posiciones impares.
  texto.split(PATRON_CODIGO_EN_LINEA).forEach((parte, indice) => {
    if (!parte) return;
    fragmento.append(indice % 2 === 1 ? crear('code', { texto: parte }) : parte);
  });
  return fragmento;
}

/** Quita las comillas invertidas para leer el texto en voz alta. */
export function textoPlano(texto) {
  return texto.replaceAll('`', '');
}

/** Anuncia un mensaje a los lectores de pantalla mediante la región aria-live global. */
export function anunciar(mensaje) {
  const region = document.querySelector('#anuncios');
  if (!region) return;
  // Vaciar y rellenar en el siguiente frame hace que se repita aunque el texto sea igual.
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = mensaje;
  });
}

/** ¿El elemento es un campo donde se escribe texto? */
export function esCampoDeTexto(elemento) {
  return elemento instanceof Element && Boolean(elemento.closest('input, textarea, select, [contenteditable="true"]'));
}

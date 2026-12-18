// Catálogo de medallas. Cada `conseguida` es una función pura que recibe el contexto que calcula medallas.js.
// Para añadir una: dibuja su SVG en img/medallas/ y añádela aquí.

import { niveles } from './niveles.js';

export const RAREZAS = { comun: 'Común', rara: 'Rara', epica: 'Épica' };

const RUTA_IMAGENES = 'img/medallas';

const medallaDeNivel = (nivel, indice) => ({
  id: `nivel-${nivel.id}`,
  nombre: nivel.titulo,
  descripcion: `Completa el nivel ${indice + 1}: ${nivel.titulo}.`,
  rareza: 'rara',
  conseguida: (contexto) => contexto.nivelCompleto(nivel),
});

const catalogo = [
  {
    id: 'primer-paso',
    nombre: 'Primer paso',
    descripcion: 'Supera tu primer ejercicio.',
    rareza: 'comun',
    conseguida: (contexto) => contexto.completados.size > 0,
  },
  ...niveles.map(medallaDeNivel),
  {
    id: 'temario-completo',
    nombre: 'Temario completo',
    descripcion: `Completa los ${niveles.length} niveles.`,
    rareza: 'epica',
    conseguida: (contexto) => niveles.every(contexto.nivelCompleto),
  },
  {
    id: 'a-la-primera',
    nombre: 'A la primera',
    descripcion: 'Supera un ejercicio en tu primer intento.',
    rareza: 'comun',
    conseguida: (contexto) => contexto.algunEjercicio((actividad) => actividad.intentosAlCompletar === 1),
  },
  {
    id: 'sin-chuleta',
    nombre: 'Sin chuleta',
    descripcion: 'Completa un nivel sin abrir ninguna solución.',
    rareza: 'comun',
    conseguida: (contexto) => contexto.algunNivelCompleto((actividad) => !actividad.vioSolucion),
  },
  {
    id: 'sin-pistas',
    nombre: 'Sin pistas',
    descripcion: 'Completa un nivel sin pistas ni soluciones.',
    rareza: 'rara',
    conseguida: (contexto) => contexto.algunNivelCompleto((actividad) => actividad.pistas === 0 && !actividad.vioSolucion),
  },
  {
    id: 'racha-3',
    nombre: 'Racha de 3 días',
    descripcion: 'Practica 3 días seguidos.',
    rareza: 'comun',
    conseguida: (contexto) => contexto.mejorRacha >= 3,
  },
  {
    id: 'racha-7',
    nombre: 'Racha de 7 días',
    descripcion: 'Practica 7 días seguidos.',
    rareza: 'rara',
    conseguida: (contexto) => contexto.mejorRacha >= 7,
  },
];

export const medallas = catalogo.map((medalla) => ({ ...medalla, imagen: `${RUTA_IMAGENES}/${medalla.id}.svg` }));

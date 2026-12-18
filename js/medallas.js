// Motor de medallas: traduce el progreso guardado a un contexto y otorga las que se acaban de cumplir.

import { niveles } from './datos/niveles.js';
import { medallas } from './datos/medallas.js';
import * as progreso from './progreso.js';

const UN_DIA_MS = 24 * 60 * 60 * 1000;

/** Días seguidos más largos. Las fechas se leen en UTC para que el cambio de hora no rompa la racha. */
export function calcularMejorRacha(dias) {
  const fechas = [...new Set(dias)].sort().map((dia) => Date.parse(`${dia}T00:00:00Z`));
  return fechas.reduce(({ mejor, actual, anterior }, fecha) => {
    const seguida = anterior !== null && fecha - anterior === UN_DIA_MS ? actual + 1 : 1;
    return { mejor: Math.max(mejor, seguida), actual: seguida, anterior: fecha };
  }, { mejor: 0, actual: 0, anterior: null }).mejor;
}

function crearContexto({ completados, actividad, dias }) {
  const clavesDe = (nivel) => nivel.ejercicios.map((ejercicio) => progreso.claveEjercicio(nivel, ejercicio));
  // Sin registro de actividad (progreso anterior a las medallas) no sabemos cómo se hizo: no cuenta.
  const cumple = (clave, condicion) => Boolean(actividad[clave]) && condicion(actividad[clave]);
  const nivelCompleto = (nivel) => clavesDe(nivel).every((clave) => completados.has(clave));

  return {
    completados,
    mejorRacha: calcularMejorRacha(dias),
    nivelCompleto,
    algunEjercicio: (condicion) => [...completados].some((clave) => cumple(clave, condicion)),
    algunNivelCompleto: (condicion) => niveles.some(
      (nivel) => nivelCompleto(nivel) && clavesDe(nivel).every((clave) => cumple(clave, condicion)),
    ),
  };
}

/** Todas las medallas con la fecha en que se consiguieron, o null si siguen bloqueadas. */
export function obtenerEstadoMedallas() {
  const { medallas: conseguidas } = progreso.obtenerResumen();
  return medallas.map((medalla) => ({ ...medalla, fecha: conseguidas[medalla.id] ?? null }));
}

/** Guarda y devuelve las medallas recién cumplidas. Si no se pueden guardar, no se anuncian (se repetirían). */
export function otorgarMedallasNuevas() {
  const resumen = progreso.obtenerResumen();
  const contexto = crearContexto(resumen);
  const nuevas = medallas.filter((medalla) => !resumen.medallas[medalla.id] && medalla.conseguida(contexto));
  if (nuevas.length === 0) return [];
  return progreso.guardarMedallas(nuevas.map(({ id }) => id)) ? nuevas : [];
}

// Progreso y código del usuario, guardados en localStorage.

const CLAVE_ALMACEN = 'learnjs:progreso:v1';

// Los campos nuevos se añaden con valores por defecto en leer(): así el progreso antiguo sigue valiendo.
function crearEstadoInicial() {
  return { completados: [], codigos: {}, todoDesbloqueado: false, actividad: {}, dias: [], medallas: {} };
}

const ACTIVIDAD_VACIA = { intentos: 0, pistas: 0, vioSolucion: false, intentosAlCompletar: null };

/** Fecha local en formato AAAA-MM-DD: las rachas cuentan días del calendario del usuario, no de UTC. */
function fechaDeHoy() {
  const hoy = new Date();
  const dosCifras = (numero) => String(numero).padStart(2, '0');
  return `${hoy.getFullYear()}-${dosCifras(hoy.getMonth() + 1)}-${dosCifras(hoy.getDate())}`;
}

function leer() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACEN));
    return { ...crearEstadoInicial(), ...guardado };
  } catch {
    // Datos corruptos o almacenamiento bloqueado: se empieza de cero sin romper la app.
    return crearEstadoInicial();
  }
}

/** Devuelve true si se pudo guardar. */
function escribir(estado) {
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export function claveEjercicio(nivel, ejercicio) {
  return `${nivel.id}/${ejercicio.id}`;
}

export function estaCompletado(clave) {
  return leer().completados.includes(clave);
}

function leerActividad(estado, clave) {
  return { ...ACTIVIDAD_VACIA, ...estado.actividad[clave] };
}

function actualizarActividad(clave, cambiar) {
  const estado = leer();
  const actividad = cambiar(leerActividad(estado, clave));
  return escribir({ ...estado, actividad: { ...estado.actividad, [clave]: actividad } });
}

export function marcarCompletado(clave) {
  const estado = leer();
  if (estado.completados.includes(clave)) return true;
  const actividad = leerActividad(estado, clave);
  return escribir({
    ...estado,
    completados: [...estado.completados, clave],
    actividad: { ...estado.actividad, [clave]: { ...actividad, intentosAlCompletar: actividad.intentos } },
  });
}

/** Cada «Comprobar» cuenta como intento y como día con actividad (para las rachas). */
export function registrarIntento(clave) {
  const hoy = fechaDeHoy();
  const estado = leer();
  const actividad = leerActividad(estado, clave);
  const dias = estado.dias.includes(hoy) ? estado.dias : [...estado.dias, hoy];
  return escribir({
    ...estado,
    dias,
    actividad: { ...estado.actividad, [clave]: { ...actividad, intentos: actividad.intentos + 1 } },
  });
}

export function registrarPista(clave, numeroPista) {
  return actualizarActividad(clave, (actividad) => ({ ...actividad, pistas: Math.max(actividad.pistas, numeroPista) }));
}

export function registrarSolucionVista(clave) {
  return actualizarActividad(clave, (actividad) => ({ ...actividad, vioSolucion: true }));
}

/** Copia de solo lectura de lo que necesitan las medallas. */
export function obtenerResumen() {
  const { completados, actividad, dias, medallas } = leer();
  return { completados: new Set(completados), actividad, dias, medallas };
}

/** Guarda las medallas nuevas con su fecha; nunca quita las que ya había. */
export function guardarMedallas(ids, fecha = Date.now()) {
  const estado = leer();
  const nuevas = Object.fromEntries(ids.map((id) => [id, fecha]));
  return escribir({ ...estado, medallas: { ...nuevas, ...estado.medallas } });
}

export function obtenerCodigoGuardado(clave) {
  return leer().codigos[clave];
}

export function guardarCodigo(clave, codigo) {
  const estado = leer();
  return escribir({ ...estado, codigos: { ...estado.codigos, [clave]: codigo } });
}

export function contarCompletados(nivel) {
  return nivel.ejercicios.filter((ejercicio) => estaCompletado(claveEjercicio(nivel, ejercicio))).length;
}

export function nivelCompletado(nivel) {
  return contarCompletados(nivel) === nivel.ejercicios.length;
}

/** El primer nivel siempre está abierto; los demás, al completar el anterior. */
export function nivelDesbloqueado(niveles, indice) {
  if (indice === 0 || leer().todoDesbloqueado) return true;
  return nivelCompletado(niveles[indice - 1]);
}

export function estaTodoDesbloqueado() {
  return leer().todoDesbloqueado;
}

export function desbloquearTodo() {
  return escribir({ ...leer(), todoDesbloqueado: true });
}

export function reiniciarProgreso() {
  try {
    localStorage.removeItem(CLAVE_ALMACEN);
    return true;
  } catch {
    return false;
  }
}

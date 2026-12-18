// Constelación de partículas que cambia de forma en cada sección de la portada:
// llaves { } (inicio), escalera de niveles (temario), ciclo de tres pasos (método) y medalla (progreso).
// Al cambiar de sección, las partículas se dispersan y se vuelven a juntar en la forma nueva.

const PARTICULAS_FORMA = 2200;
const PARTICULAS_AMBIENTE = 240;
const PROPORCION_NODOS = 0.32;
const PALETA = ['#8052ff', '#ffb829', '#2bc4a4', '#ff4fd8', '#4f8bff', '#c9b8ff'];
const NIVELES_PROFUNDIDAD = 4;
const DISTANCIA_CAMARA = 4.2;
const INCLINACION_BASE = 0.12;
const GROSOR_Z = 0.16;
const DISPERSION_TRAZO = 0.022;
const RADIO_NODO = 0.07;
const AMPLITUD_BALANCEO_RAD = 0.32;
const VELOCIDAD_BALANCEO = 0.35;
const RAPIDEZ_SUAVIZADO = 2.6;
const RAPIDEZ_RATON = 3;
const CAIDA_PULSO = 2.2;
const FUERZA_PULSO = 0.05;
const DURACION_ENTRADA_MS = 2200;
const DURACION_CAMBIO_MS = 1500;
const AMPLITUD_DISPERSION = 0.55;
const ANCHO_ESCRITORIO_PX = 1024;
const OPACIDAD_MOVIL = 0.32;
// Lienzo a 1×: con más densidad, dibujar cuesta de 5 a 7 veces más (medido: 4 ms frente a 30 ms a 2×).
const DENSIDAD_LIENZO = 1;
const COS_120 = Math.cos((Math.PI * 2) / 3);
const SEN_120 = Math.sin((Math.PI * 2) / 3);
const PASOS_CURVA = 48;

// ---------- Formas (funciones puras: nodos y trazos en 2D, unidades entre -1 y 1) ----------

function arco(radio, desde, hasta, pasos = PASOS_CURVA) {
  return Array.from({ length: pasos + 1 }, (_, indice) => {
    const angulo = desde + ((hasta - desde) * indice) / pasos;
    return [Math.cos(angulo) * radio, Math.sin(angulo) * radio];
  });
}

/** Una llave: `lado` -1 dibuja «{» y 1 dibuja «}». */
function llave(lado) {
  return Array.from({ length: PASOS_CURVA + 1 }, (_, indice) => {
    const y = 0.9 - (1.8 * indice) / PASOS_CURVA;
    const pico = Math.max(0, 1 - Math.abs(y) / 0.2) * 0.2;
    const remate = Math.max(0, (Math.abs(y) - 0.68) / 0.22) ** 2 * 0.2;
    return [lado * (0.56 + pico - remate), y];
  });
}

function formaLlaves() {
  return {
    trazos: [llave(-1), llave(1)],
    nodos: [[-0.36, 0.9], [-0.76, 0], [-0.36, -0.9], [0.36, 0.9], [0.76, 0], [0.36, -0.9]],
  };
}

/** Ocho peldaños: uno por nivel del temario. Nodos pequeños para que no tapen los escalones. */
function formaEscalera() {
  const PELDANOS = 8;
  const ANCHO_PELDANO = 0.25;
  const ALTO_PELDANO = 0.25;
  const esquinas = Array.from({ length: PELDANOS }, (_, indice) => [-0.95 + indice * ANCHO_PELDANO, -0.9 + indice * ALTO_PELDANO]);
  const recorrido = esquinas.flatMap(([x, y], indice) => {
    const siguiente = esquinas[indice + 1];
    return siguiente ? [[x, y], [siguiente[0], y]] : [[x, y], [x + ANCHO_PELDANO, y]];
  });
  return { trazos: [recorrido], nodos: esquinas, radioNodo: RADIO_NODO * 0.45 };
}

/** Escribe → mira → comprueba: tres nodos unidos por arcos con su punta de flecha. */
function formaCiclo() {
  const RADIO = 0.74;
  const HUECO = 0.32;
  const angulos = [Math.PI / 2, Math.PI / 2 + (Math.PI * 2) / 3, Math.PI / 2 + (Math.PI * 4) / 3];
  const arcos = angulos.map((angulo) => arco(RADIO, angulo + HUECO, angulo + (Math.PI * 2) / 3 - HUECO, 36));
  const flechas = arcos.map((puntos) => {
    const [px, py] = puntos.at(-1);
    const [ax, ay] = puntos.at(-4);
    const [dx, dy] = [px - ax, py - ay];
    const largo = Math.hypot(dx, dy);
    const [ux, uy] = [dx / largo, dy / largo];
    const PUNTA = 0.13;
    return [
      [px - ux * PUNTA - uy * PUNTA * 0.6, py - uy * PUNTA + ux * PUNTA * 0.6],
      [px, py],
      [px - ux * PUNTA + uy * PUNTA * 0.6, py - uy * PUNTA - ux * PUNTA * 0.6],
    ];
  });
  return { trazos: [...arcos, ...flechas], nodos: angulos.map((angulo) => [Math.cos(angulo) * RADIO, Math.sin(angulo) * RADIO]) };
}

/** Medalla: anillo exterior y estrella de cinco puntas, como las de la vitrina. */
function formaMedalla() {
  const puntas = Array.from({ length: 5 }, (_, indice) => {
    const angulo = Math.PI / 2 + (indice * Math.PI * 2) / 5;
    return [Math.cos(angulo) * 0.58, Math.sin(angulo) * 0.58];
  });
  const estrella = [0, 2, 4, 1, 3, 0].map((indice) => puntas[indice]);
  return { trazos: [arco(0.9, 0, Math.PI * 2, 96), estrella], nodos: puntas };
}

const FORMAS = { llaves: formaLlaves(), escalera: formaEscalera(), ciclo: formaCiclo(), medalla: formaMedalla() };

// ---------- Muestreo ----------

function aleatorioNormal() {
  // Box-Muller: distribución normal para repartir direcciones de forma uniforme.
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

function direccionAleatoria() {
  const [x, y, z] = [aleatorioNormal(), aleatorioNormal(), aleatorioNormal()];
  const longitud = Math.hypot(x, y, z) || 1;
  return [x / longitud, y / longitud, z / longitud];
}

/** Segmentos con su longitud acumulada, para repartir partículas a lo largo de los trazos de forma uniforme. */
function prepararSegmentos(trazos) {
  const segmentos = trazos.flatMap((puntos) => puntos.slice(1).map((fin, indice) => [puntos[indice], fin]));
  let acumulado = 0;
  return segmentos.map(([inicio, fin]) => {
    acumulado += Math.hypot(fin[0] - inicio[0], fin[1] - inicio[1]);
    return { inicio, fin, acumulado };
  });
}

function puntoEnTrazos(segmentos) {
  const total = segmentos.at(-1).acumulado;
  const objetivo = Math.random() * total;
  const { inicio, fin, acumulado } = segmentos.find((segmento) => segmento.acumulado >= objetivo);
  const largo = Math.hypot(fin[0] - inicio[0], fin[1] - inicio[1]) || 1;
  const t = 1 - (acumulado - objetivo) / largo;
  return [
    inicio[0] + (fin[0] - inicio[0]) * t + aleatorioNormal() * DISPERSION_TRAZO,
    inicio[1] + (fin[1] - inicio[1]) * t + aleatorioNormal() * DISPERSION_TRAZO,
    (Math.random() - 0.5) * GROSOR_Z,
  ];
}

function puntoEnNodo([x, y], radioNodo) {
  const [dx, dy, dz] = direccionAleatoria();
  const distancia = Math.abs(aleatorioNormal()) * radioNodo;
  return [x + dx * distancia, y + dy * distancia, dz * distancia];
}

/** Destinos de cada partícula en una forma. La misma partícula es siempre nodo o siempre trazo: el cambio queda más limpio. */
function calcularDestinos(forma, totalNodos) {
  const segmentos = prepararSegmentos(forma.trazos);
  return Array.from({ length: PARTICULAS_FORMA }, (_, indice) => (indice < totalNodos
    ? puntoEnNodo(forma.nodos[indice % forma.nodos.length], forma.radioNodo ?? RADIO_NODO)
    : puntoEnTrazos(segmentos)));
}

function crearParticulas() {
  const totalNodos = Math.round(PARTICULAS_FORMA * PROPORCION_NODOS);
  const destinos = Object.fromEntries(Object.entries(FORMAS).map(([nombre, forma]) => [nombre, calcularDestinos(forma, totalNodos)]));
  const deForma = Array.from({ length: PARTICULAS_FORMA }, (_, indice) => ({
    destinos: Object.fromEntries(Object.keys(FORMAS).map((nombre) => [nombre, destinos[nombre][indice]])),
    color: Math.floor(Math.random() * PALETA.length),
    tamano: indice < totalNodos ? 0.9 + Math.random() * 0.9 : 0.5 + Math.random() * 0.7,
    ambiente: false,
  }));
  const ambiente = Array.from({ length: PARTICULAS_AMBIENTE }, () => ({
    fija: direccionAleatoria().map((eje) => eje * (1.5 + Math.random() * 1.8)),
    color: Math.floor(Math.random() * PALETA.length),
    tamano: 0.5 + Math.random() * 0.9,
    ambiente: true,
  }));
  return [...deForma, ...ambiente].map((particula) => ({
    ...particula,
    // Origen disperso: al cargar, las partículas vuelan desde aquí hasta la primera forma.
    desde: direccionAleatoria().map((eje) => eje * (1.8 + Math.random() * 1.4)),
    desvio: direccionAleatoria(),
    fase: Math.random() * Math.PI * 2,
    giroPropio: (Math.random() - 0.5) * 1.4,
  }));
}

const suavizarEntradaSalida = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const acercar = (actual, objetivo, factor) => actual + (objetivo - actual) * factor;

// ---------- Componente ----------

/**
 * Monta la animación en un canvas.
 * Devuelve `irA({ forma, giro, posicionX })`, `pausar(boolean)` y `destruir()`.
 */
export function crearConstelacion(canvas, { forma: formaInicial = 'llaves', giro: giroInicial = 0, posicionX: posicionInicial = 0.5 } = {}) {
  const contexto = canvas.getContext('2d');
  const particulas = crearParticulas();
  const control = new AbortController();
  const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  const objetivo = { giro: giroInicial, posicionX: posicionInicial, ratonX: 0, ratonY: 0 };
  const estado = { giro: giroInicial, posicionX: posicionInicial, ratonX: 0, ratonY: 0, pulso: 0, balanceo: 0 };
  const cambio = { forma: formaInicial, progreso: 0, duracion: DURACION_ENTRADA_MS };
  const lienzo = { ancho: 0, alto: 0, densidad: 1 };
  let ultimoInstante = null;
  let idFotograma = null;
  let pausado = false;

  const debeAnimar = () => !pausado && !movimientoReducido.matches;

  /** Posición de una partícula en este instante del cambio de forma. */
  function posicionActual(particula) {
    const destino = particula.ambiente ? particula.fija : particula.destinos[cambio.forma];
    const t = suavizarEntradaSalida(cambio.progreso);
    // Hacia la mitad del viaje se separan de su camino: así la forma se deshace y se rehace.
    const separacion = Math.sin(Math.PI * cambio.progreso) * (particula.ambiente ? 0 : AMPLITUD_DISPERSION);
    return particula.desde.map((origen, eje) => origen + (destino[eje] - origen) * t + particula.desvio[eje] * separacion);
  }

  function cambiarForma(forma) {
    particulas.forEach((particula) => {
      particula.desde = posicionActual(particula);
    });
    Object.assign(cambio, { forma, progreso: 0, duracion: DURACION_CAMBIO_MS });
  }

  function ajustarTamano() {
    lienzo.densidad = DENSIDAD_LIENZO;
    lienzo.ancho = canvas.clientWidth;
    lienzo.alto = canvas.clientHeight;
    canvas.width = Math.round(lienzo.ancho * lienzo.densidad);
    canvas.height = Math.round(lienzo.alto * lienzo.densidad);
  }

  /** Posición, escala y opacidad según el tamaño de pantalla. */
  function calcularEncuadre() {
    const { ancho, alto } = lienzo;
    if (ancho < ANCHO_ESCRITORIO_PX) {
      return { centroX: ancho * 0.5, centroY: alto * 0.4, radio: Math.min(ancho * 0.42, alto * 0.3), opacidad: OPACIDAD_MOVIL };
    }
    return { centroX: ancho * estado.posicionX, centroY: alto * 0.52, radio: Math.min(alto * 0.36, ancho * 0.19), opacidad: 1 };
  }

  function actualizarEstado(segundos, ahora) {
    const factor = 1 - Math.exp(-RAPIDEZ_SUAVIZADO * segundos);
    const factorRaton = 1 - Math.exp(-RAPIDEZ_RATON * segundos);
    estado.giro = acercar(estado.giro, objetivo.giro, factor);
    estado.posicionX = acercar(estado.posicionX, objetivo.posicionX, factor);
    estado.ratonX = acercar(estado.ratonX, objetivo.ratonX, factorRaton);
    estado.ratonY = acercar(estado.ratonY, objetivo.ratonY, factorRaton);
    // Balanceo suave en vez de giro completo: las formas son planas y de canto no se leerían.
    estado.balanceo = Math.sin((ahora / 1000) * VELOCIDAD_BALANCEO) * AMPLITUD_BALANCEO_RAD;
    estado.pulso *= Math.exp(-CAIDA_PULSO * segundos);
    cambio.progreso = Math.min(1, cambio.progreso + (segundos * 1000) / cambio.duracion);
  }

  function dibujar(ahora) {
    const { centroX, centroY, radio, opacidad } = calcularEncuadre();
    const guinada = estado.giro + estado.balanceo + estado.ratonX * 0.3;
    const cabeceo = INCLINACION_BASE + estado.ratonY * 0.18;
    const [cosG, senG, cosC, senC] = [Math.cos(guinada), Math.sin(guinada), Math.cos(cabeceo), Math.sin(cabeceo)];
    const escala = radio * (1 + estado.pulso * FUERZA_PULSO);
    const tamanoBase = Math.max(1.8, Math.min(4.2, radio * 0.011));
    const segundos = ahora / 1000;

    // Un trazo por color y profundidad (24 trazos) en lugar de uno por triángulo: mucho más rápido.
    const totalCubos = PALETA.length * NIVELES_PROFUNDIDAD;
    const trazos = { forma: Array.from({ length: totalCubos }, () => new Path2D()), ambiente: Array.from({ length: totalCubos }, () => new Path2D()) };

    particulas.forEach((particula) => {
      const [x, y, z] = posicionActual(particula);
      // Rotación en Y (giro) y en X (inclinación).
      const x1 = x * cosG - z * senG;
      const z1 = x * senG + z * cosG;
      const y2 = y * cosC - z1 * senC;
      const z2 = y * senC + z1 * cosC;
      const perspectiva = DISTANCIA_CAMARA / (DISTANCIA_CAMARA - z2);
      const pantallaX = centroX + x1 * perspectiva * escala;
      const pantallaY = centroY - y2 * perspectiva * escala;
      const cercania = Math.min(1, Math.max(0, (z2 + 1.2) / 2.4));
      const nivel = Math.min(NIVELES_PROFUNDIDAD - 1, Math.floor(cercania * NIVELES_PROFUNDIDAD));
      const tamano = particula.tamano * perspectiva * tamanoBase;
      const angulo = particula.fase + segundos * particula.giroPropio;

      // Los otros dos vértices salen de rotar el primero ±120°: un seno y un coseno por triángulo, no seis.
      const vx = Math.cos(angulo) * tamano;
      const vy = Math.sin(angulo) * tamano;
      const trazo = (particula.ambiente ? trazos.ambiente : trazos.forma)[particula.color * NIVELES_PROFUNDIDAD + nivel];
      trazo.moveTo(pantallaX + vx, pantallaY + vy);
      trazo.lineTo(pantallaX + vx * COS_120 - vy * SEN_120, pantallaY + vx * SEN_120 + vy * COS_120);
      trazo.lineTo(pantallaX + vx * COS_120 + vy * SEN_120, pantallaY - vx * SEN_120 + vy * COS_120);
      trazo.closePath();
    });

    contexto.setTransform(lienzo.densidad, 0, 0, lienzo.densidad, 0, 0);
    contexto.clearRect(0, 0, lienzo.ancho, lienzo.alto);
    // «lighter» suma la luz donde se cruzan triángulos, como en un cúmulo de estrellas.
    contexto.globalCompositeOperation = 'lighter';
    contexto.lineWidth = 1;
    [['forma', 1], ['ambiente', 0.35]].forEach(([grupo, intensidad]) => {
      trazos[grupo].forEach((trazo, indice) => {
        const color = Math.floor(indice / NIVELES_PROFUNDIDAD);
        const nivel = indice % NIVELES_PROFUNDIDAD;
        contexto.strokeStyle = PALETA[color];
        contexto.globalAlpha = (0.18 + (0.82 * (nivel + 1)) / NIVELES_PROFUNDIDAD) * intensidad * opacidad;
        contexto.stroke(trazo);
      });
    });
  }

  function fotograma(ahora) {
    const segundos = ultimoInstante === null ? 0 : Math.min(0.05, (ahora - ultimoInstante) / 1000);
    ultimoInstante = ahora;
    actualizarEstado(segundos, ahora);
    dibujar(ahora);
    idFotograma = debeAnimar() ? requestAnimationFrame(fotograma) : null;
  }

  function arrancar() {
    if (idFotograma !== null) return;
    ultimoInstante = null;
    idFotograma = requestAnimationFrame(fotograma);
  }

  /** Sin animación: la forma aparece ya terminada, sin viaje ni dispersión. */
  function dibujarQuieto() {
    Object.assign(estado, { giro: objetivo.giro, posicionX: objetivo.posicionX, pulso: 0, balanceo: 0 });
    cambio.progreso = 1;
    dibujar(performance.now());
  }

  function refrescar() {
    if (debeAnimar()) {
      arrancar();
      return;
    }
    dibujarQuieto();
  }

  window.addEventListener('pointermove', (evento) => {
    objetivo.ratonX = (evento.clientX / window.innerWidth - 0.5) * 2;
    objetivo.ratonY = (evento.clientY / window.innerHeight - 0.5) * 2;
  }, { signal: control.signal });
  movimientoReducido.addEventListener('change', refrescar, { signal: control.signal });

  const observadorTamano = new ResizeObserver(() => {
    ajustarTamano();
    if (!debeAnimar()) dibujarQuieto();
  });
  observadorTamano.observe(canvas);

  ajustarTamano();
  refrescar();

  return {
    irA({ forma, giro, posicionX }) {
      objetivo.giro = giro;
      objetivo.posicionX = posicionX;
      estado.pulso = 1;
      if (forma && forma !== cambio.forma) cambiarForma(forma);
      if (!debeAnimar()) dibujarQuieto();
    },
    pausar(valor) {
      pausado = valor;
      refrescar();
    },
    destruir() {
      cancelAnimationFrame(idFotograma);
      idFotograma = null;
      observadorTamano.disconnect();
      control.abort();
    },
  };
}

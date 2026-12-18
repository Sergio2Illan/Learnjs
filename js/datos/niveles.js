// Orden de los niveles. Para añadir uno: crea su archivo en datos/ e inclúyelo aquí.

import { nivelDatos } from './nivel-datos.js';
import { nivelDesplegables } from './nivel-desplegables.js';
import { nivelAcordeones } from './nivel-acordeones.js';
import { nivelFiltros } from './nivel-filtros.js';
import { nivelAnaliticas } from './nivel-analiticas.js';
import { nivelPoo } from './nivel-poo.js';
import { nivelPromesas } from './nivel-promesas.js';
import { nivelFormularios } from './nivel-formularios.js';
import { nivelApi } from './nivel-api.js';
import { nivelPatrones } from './nivel-patrones.js';

export const niveles = [nivelDatos, nivelDesplegables, nivelAcordeones, nivelFiltros, nivelAnaliticas, nivelPoo, nivelPromesas, nivelFormularios, nivelApi, nivelPatrones];

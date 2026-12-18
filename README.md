# learnJS

Web para aprender **JavaScript intermedio construyendo interfaces reales**: menús, acordeones, filtros, clases, promesas y patrones de diseño. Cada ejercicio se escribe y se ejecuta en el navegador, y se corrige al momento con pruebas automáticas.

## Qué ofrece

- **8 niveles y 23 ejercicios** que se desbloquean en orden. Si ya dominas un tema, puedes desbloquearlos todos.
- **Editor con autocompletado** (Ctrl + Espacio) y una chuleta en cada nivel.
- **Vista previa y consola en directo**, con los errores traducidos al español y la línea en la que ocurren.
- **Pruebas automáticas** que explican qué objetivo falla y por qué.
- **Ayuda en tres pasos**: tres pistas y, al final, la solución.
- **Medallas**, 15 en total (comunes, raras y épicas), por completar niveles, acertar a la primera, no usar pistas o mantener una racha de días.
- **El progreso se guarda en tu navegador** (`localStorage`). No hacen falta cuentas ni servidor.

## Temario

| Nº | Nivel | Ejercicios | Qué aprendes |
|---|---|---|---|
| 01 | Atributos data-* | 4 | Guardar información en el HTML con `data-*`, leerla con `dataset` y usarla para delegar eventos y guardar estado. |
| 02 | Desplegables | 2 | Menús que se abren y se cierran bien con ratón, con teclado y con lectores de pantalla. |
| 03 | Acordeones | 2 | Paneles plegables con un solo listener (delegación de eventos) y navegación completa con teclado. |
| 04 | Filtros | 2 | Búsqueda sin tildes, filtros combinados y `debounce`. |
| 05 | Analíticas | 2 | Registrar eventos de uso y convertirlos en métricas con `reduce`. |
| 06 | POO con clases | 4 | Getters, campos privados, herencia y componentes que se crean y se destruyen. |
| 07 | Promesas y async/await | 4 | Crear promesas, `await`, gestión de errores, `Promise.all` / `allSettled` y límites de tiempo con `Promise.race`. |
| 08 | Patrones de diseño | 3 | Observer, Strategy y Módulo con estado privado. |

## Cómo funciona por dentro

- **SPA en JavaScript vanilla**, con módulos ES y rutas por hash (`#/`, `#/niveles`, `#/nivel/ejercicio`…), sin dependencias ni paso de compilación.
- **Ejercicios como datos.** Cada nivel es un archivo en `js/datos/` con enunciado, HTML y CSS de partida, código inicial, pistas, solución y pruebas.
- **Ejecución aislada.** El código del alumno y cada prueba se ejecutan en un `iframe` con `sandbox`.
- **Accesibilidad (WCAG 2.2 AA)**:
  - HTML semántico y uso completo con teclado;
  - foco visible y avisos anunciados a lectores de pantalla;
  - el fondo animado respeta `prefers-reduced-motion` y tiene un botón para pausarlo.

```
learnJS/
├── index.html
├── css/styles.css
├── img/            logo y medallas (SVG)
└── js/
    ├── app.js      arranque y rutas
    ├── vistas/     inicio/temario y pantalla de ejercicio
    ├── datos/      niveles, medallas y sugerencias del autocompletado
    └── …           editor, ejecutor de pruebas, progreso, medallas, avisos
```

## Ejecutarla en local

Necesita un servidor estático, porque los módulos ES no se cargan desde `file://`. Por ejemplo:

```bash
npx http-server -p 5175 -c-1
```

Después abre http://localhost:5175.

## Licencia

© 2026 Sergio2Illan. **Todos los derechos reservados.** El código es público solo para que pueda consultarse. No se puede copiar, modificar, distribuir ni reutilizar sin permiso escrito del autor. Consulta [LICENSE](LICENSE).

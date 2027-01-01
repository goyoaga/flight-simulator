# Informe de pruebas · 0.1.0 · 2027-01-01

## Entorno y alcance

Node.js 22.16.0, TypeScript global 5.8.3, Linux. Se compilaron los módulos físicos, configuración JSON, terreno y reloj con `tsc -p tsconfig.test.json`, y se ejecutaron pruebas mediante `node --test tests/*.test.mjs`. No se instaló Three.js/Vite: DNS de npm falló (EAI_AGAIN). No se ha hecho build completo ni probado WebGL, GPU, navegador, móvil o FPS. Se verificó sintaxis de módulos TypeScript mediante `transpileModule`, que no sustituye al chequeo de tipos completo.

## Matriz de aceptación (no confundir pruebas parciales con aceptación)

| ID | Estado | Evidencia y pendiente |
|---|---|---|
| AC01 | Bloqueado | Compilación del núcleo sí; build Vite y consola de navegador pendientes. |
| AC02 | Parcial | Terreno, lago y pista deterministas probados por consultas; apariencia/carga visual no probadas; reintento por recarga previsto. |
| AC03 | Parcial | Estado inicial y 10 s estacionado comprobados en física; vista/mandos por probar. |
| AC04 | Parcial | Test automático de aceleración y transición AIRBORNE por fuerzas superado; pilotaje navegador pendiente. |
| AC05 | Parcial | Potencia, flaps y mandos programados; validar ascensos/giros/descensos durante vuelo controlado. |
| AC06 | Parcial | Descenso de CL tras ángulo crítico probado; aviso y recuperación pilotada no verificados. |
| AC07 | Parcial | Contacto suave y frenado probados desde aproximación preconfigurada; circuito completo pendiente. |
| AC08 | Parcial | Contacto con agua y reset físico probados; falta probar impacto severo y flujo UI en navegador. |
| AC09 | Parcial | Dos puntos de vista programados; cabina/relojes pendientes; cámara no probada. |
| AC10 | Parcial | HUD y conversiones implementados, sin prueba visual ni de unidades independiente. |
| AC11 | Parcial | Paso fijo 30/60 FPS y diez reinicios físicos verificados; pausa/UI/listeners/recursos en navegador pendientes. |
| AC12 | Pendiente | Web Audio API aún no implementada. |
| AC13 | Pendiente | Layout adaptable y fullscreen/fallback CSS programados; controles táctiles y validación dispositivo pendientes. |
| AC14 | Pendiente | Preferencias localStorage y perfiles aún no implementados. |
| AC15 | Pendiente | FPS/frame time y peso de build no medidos. |
| AC16 | Parcial | Inventario sin activos gráficos externos; falta verificación de dependencias instaladas y GLB definitivo. |
| AC17 | Bloqueado | Base relativa configurada; falta ejecutar build, servidor estático y subruta. Instrucciones documentadas. |

**No se ha cerrado ninguna etapa como plenamente aceptada.**

## Salida real de pruebas del núcleo

```text

> bush-flight@0.1.0 test
> tsc -p tsconfig.test.json && node --test tests/*.test.mjs

TAP version 13
# Subtest: terrain deterministic, runway flat and lake wet
ok 1 - terrain deterministic, runway flat and lake wet
  ---
  duration_ms: 4.898219
  type: 'test'
  ...
# Subtest: idle remains finite and stationary
ok 2 - idle remains finite and stationary
  ---
  duration_ms: 54.502839
  type: 'test'
  ...
# Subtest: post-stall lift decreases
ok 3 - post-stall lift decreases
  ---
  duration_ms: 0.349008
  type: 'test'
  ...
# Subtest: accelerate and take off with physical forces
ok 4 - accelerate and take off with physical forces
  ---
  duration_ms: 22.437669
  type: 'test'
  ...
# Subtest: water contact and restart
ok 5 - water contact and restart
  ---
  duration_ms: 0.312763
  type: 'test'
  ...
# Subtest: fixed clock independent of render frequency
ok 6 - fixed clock independent of render frequency
  ---
  duration_ms: 79.519328
  type: 'test'
  ...
# Subtest: gentle contact on runway and braking from seeded approach
ok 7 - gentle contact on runway and braking from seeded approach
  ---
  duration_ms: 50.999148
  type: 'test'
  ...
# Subtest: ten resets restore complete physical state
ok 8 - ten resets restore complete physical state
  ---
  duration_ms: 113.425556
  type: 'test'
  ...
# Subtest: invalid configuration rejected
ok 9 - invalid configuration rejected
  ---
  duration_ms: 5.146795
  type: 'test'
  ...
# Subtest: saturating commands prevents invalid power and flaps
ok 10 - saturating commands prevents invalid power and flaps
  ---
  duration_ms: 9.900591
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 533.585196
```

## v0.2.0 — 2027-01-01

- npm test: 14/14 superadas (10 físicas anteriores + 4 audio/preferencias).
- TypeScript estricto: módulos FlightAudio, ControlsHelp, Preferences y sus dependencias físicas verificados con tsc local.
- npm run build: bloqueado por ausencia de dependencias Three.js y Vite en este entorno. No se verificó WebGL ni audio en navegador.
- AC12 y AC14 (preferencias de audio y ayuda): implementación parcial, validación manual pendiente. AC10/11: prueba visual de ayuda y pausa/reinicio pendiente. No se modifica la física ni el terreno.
- Validación manual: iniciar, escuchar ralentí, variar potencia, despegar y escuchar viento, comprobar aviso de pérdida, aterrizar, verificar silencio en pausa y accidente, reiniciar diez veces, probar volumen cero, mute, ocultar ayuda, transparencia, pulsaciones y persistencia tras recargar. Comprobar consola y FPS frente a v0.1.0.

## v0.3.0
- `npm test` con Node 22.16.0 y TypeScript 5.8.3: 16/16 superadas. Se actualiza la prueba de audio para exigir viento cero; se añaden pruebas de envolvente de ruedas en pista/césped con cabeceo y alabeo variables y aterrizaje sembrado sobre césped con frenado y asentamiento de cola. Se mantienen los tests de despegue, pérdida (curva CL), pista, agua, reinicio y paso fijo.
- `npm run build`: intentado, bloqueado por módulos Three.js/Vite ausentes. No se verificó render, FPS, audio real ni vuelo interactivo de esta versión. AC07 parcial, AC12 parcial, AC15 pendiente; no se da por cerrada la etapa 4.
- Prueba manual prioritaria: aterrizar con cola baja en pista y césped, comprobar que no penetra estabilizador ni ruedas; probar contacto sobre principales, frenado, reinicio, comparar FPS y mezcla de audio. No confundir prueba de envolvente con validación de colisiones de fuselaje/alas.

## v0.3.1
21/21 pruebas ejecutadas con npm test (Node 22.16, TypeScript 5.8.3 global). Incluyen 25 s frenado en pendiente sintética de 15°, choque contra árbol generado, resistencia de pista/césped, contador de contacto y objetivos de audio diferenciados. TypeScript del módulo Web Audio comprobado por separado. Sin prueba audible, WebGL ni build integral.

## v0.4.0 — 2027-01-01

- `npm test`: **26/26 superadas** con Node 22.16.0 y TypeScript 5.8.3 global. Las 21 pruebas de v0.3.1 siguen pasando; cinco pruebas nuevas cubren perfiles/preferencias, adaptación con histéresis, ruido periódico, datos de materiales deterministas y coincidencia de altura/normales de render con el terreno físico en límites y puntos del escenario.
- Comparación con el ZIP de v0.3.1: archivos `src/physics/`, `src/audio/`, `src/world/terrain.ts`, `src/world/trees.ts`, `src/core/clock.ts` y `docs/SPEC.md` byte a byte sin cambios. No se ha modificado la geografía ni la generación física de obstáculos. Las animaciones visuales son nuevas y deben comprobarse.
- `npm run assets:fetch -- --dry-run`: plan correcto de nueve JPEG CC0. Ejecución real del instalador: `fetch failed` al acceder a la primera textura; no se descargó ninguna, el manifiesto conserva `ready: false`. Se preservan los materiales incluidos.
- `npm install --fetch-retries=0 --fetch-timeout=5000 --no-audit --no-fund`: falló por EAI_AGAIN de registry.npmjs.org. `npm run build`: bloqueado por ausencia de Three.js, sus tipos y Vite. Sin lockfile generado, dist ni prueba de WebGL/browser, sin capturas verificadas ni FPS medidos. Los tests no validan los shaders ni el aspecto visual.
- Revisión estática: se consultó la estructura de shaders de Three.js r180 para confirmar las ubicaciones de map_fragment, roughnessmap_fragment y normal_fragment_maps. No es una compilación GLSL real.

### Aceptación y pruebas de usuario

AC02, AC09, AC14, AC15, AC17: implementación gráfica parcial/validación pendiente. AC04–AC08: regresiones automatizadas superadas, repetir circuito pilotado y colisiones para verificar nuevas representaciones. AC12: audio sin modificación, sintetizado aceptado provisionalmente, no grabaciones reales. AC13 y funciones de cabina/mapa/partículas: pendientes. AC16: ZIP sólo código y activos procedurales originales, candidatos CC0 documentados; descarga opcional pendiente de verificación. Ningún objetivo de rendimiento se presenta como alcanzado sin mediciones en navegador.

Protocolo: instalar dependencias, ejecutar tests, opcional instalar texturas, ejecutar Vite, verificar calidad Alta/Media/Baja/Auto y estado de texturas, F3, vuelo alrededor del lago, rodaje/aterrizaje, colisión con árbol, diez reinicios, recarga, build y subruta. Registrar GPU, navegador, resolución y FPS. No publicar en PRO.

- Comprobación adicional: sintaxis/transpilación de los 26 módulos TypeScript sin dependencias externas (sin errores de sintaxis), sintaxis del instalador y correspondencia de identificadores DOM literales. Esto no sustituye el tipado con Three.js ni el build integral.

## G0 local

2027-01-01 · Codex · v0.4.0 local 4645872, código idéntico a main 90e77c5 · Windows x64 10.0.26300, Intel i3-1115G4, Intel UHD ANGLE D3D11, Chrome headless 159.0.8154.113, WebGL2, DPR 1, 1280 × 720, valle procedural. Node 24.22.1, npm 12.2.1, Python 3.14.2. npm ls --depth=0 coincide con package.json y lockfile v3, Three y tipos 0.180.0, TS 5.9.3 y Vite 6.4.1. No se reinstaló ni regeneró el lockfile. No se realizó auditoría remota de vulnerabilidades.

|Caso y comprobación esperada|Resultado observado|
|---|---|
|AC01/17 compilar y cargar recursos relativos|PASS local. [npm test](evidence-g0/test.txt) 26/26, [npm run build](evidence-g0/build.txt) 34 módulos. npm run dev -- --port 5187 --strictPort arrancó en 573 ms. Las peticiones externas al proceso aislado agotaron tiempo. Repetición mediante createServer y preview de Vite en el mismo proceso, HTTP 200 para raíz, módulo principal y manifest. Copia de dist bajo /bush/ con servidor estático Python en loopback, HTML, JS, CSS y manifest 200, recarga 304/200. Dos 404 de favicon.ico, sin excepciones JS ni errores de shader observados. Hostinger NOT RUN.|
|AC02–05/09–11/14 arranque, mandos, ascenso, pausa y persistencia|PASS parcial. [Registro](evidence-g0/browser.txt). Activar inicio, F3, cambiar perfiles, C dos veces, F, PageUp hasta leer 39 kt, S un segundo y observar tras tres segundos. De 0 kt y 175 ft a 58 kt y 195 ft en el HUD, flaps 15°. Escape abrió menú. Diez reinicios con pausa, final 0 kt, potencia y flaps a cero, 800 RPM. Medio persistió tras recarga. Sin conteo de listeners ni ensayo de foco, virajes o circuito. Cabina analógica pendiente.|
|AC06–08 pérdida, contacto y accidentes|PASS de regresiones automatizadas para curva CL, contacto sembrado, freno, cola, agua y árboles. NOT RUN recuperación pilotada, circuito completo, edificios y contacto en LEIS.|
|AC12 audio por gesto y silencio de viento|PASS parcial. Web Audio pasó de suspended a running a 48 kHz tras gesto automatizado. Pruebas de objetivos de mezcla correctas. Chrome arrancó con salida silenciada, escucha NOT RUN.|
|AC13/16 táctil y licencias|Dispositivo móvil NOT RUN. Inventario parcial, manifest ready false, sin ejecución del instalador de texturas.|
|AC15 medir tiempos y carga|PASS de muestra estacionaria, sin aceptación global. Datos siguientes. GEO01 parcial, GEO02–10 NOT RUN.|

Cámara exterior inmóvil en pista. Cada selección se estabilizó 2 s y se tomaron 240 intervalos requestAnimationFrame durante 4 s. Mediana 16,7 ms (59,9 FPS por inversa) en todos. F3 es una ventana independiente. Las cuentas de geometrías y texturas no son bytes de VRAM.

|Selección|Buffer|p95 ms|FPS F3|Triángulos|Llamadas|Geometrías / texturas|
|---|---|---:|---:|---:|---:|---:|
|Auto en Medio|1280×720|17,0|60|573344|348|118 / 11|
|Bajo|1088×612|17,0|60|510956|274|118 / 11|
|Alto|1280×720|16,9|60|1288546|560|118 / 12|
|Medio|1280×720|16,9|59|601944|348|118 / 12|

Repetir con misma ruta, equipo y perfil, ventana larga para Auto y medición de memoria, tirones y transferencia durante streaming. [Auditoría y capturas](AUDIT_LEIS.md).

## Relieve experimental · 5c81058 · 2027-01-01

Mismo equipo que G0. [npm test](evidence-g2/test.txt) PASS 30/30, [npm run build](evidence-g2/build.txt) PASS con aviso de tamaño JS. Nuevos casos de integridad, rechazo NoData y límites, ida y vuelta UTM, altura al origen (103,60 frente a 103,596 m reproyectados), cuatro bordes a paso de metro con diferencia <1e-8 m entre interpoladores, apoyo durante 10 s, reinicio y despegue dentro de pista con estado idéntico tras 11 s a 30/60 Hz. Son tolerancias internas de cálculo.

[Sesión inicial](evidence-g2/browser.txt) Chrome headless, F3 en pista a 1280 × 720, Auto/Bajo/Alto/Medio 60,1/60/60/60 FPS, p95 17/17/17,1/17 ms en ventanas de 4 s, Bajo con buffer 1088 × 612. Cámara C, F, PageUp y S, pausa, diez reinicios y recarga de Medio. [Pista](evidence-g2/pista.jpg) · [piloto](evidence-g2/piloto.jpg) · [despegue](evidence-g2/vuelo.jpg) · [ascenso](evidence-g2/ascenso.jpg). Muestra anterior al ajuste final de bordes y crédito. [Prueba final en subruta](evidence-g2/smoke.txt) tras correcciones de codificación y aviso de error. near.bin truncado bloqueó inicio y permitió reintento, valle 000°, LEIS 038° y [vuelo con órbita](evidence-g2/entorno.jpg). Persiste 404 de favicon. Sin validación de escucha, circuito completo, móvil, límite en vuelo o exactitud externa. G2 pendiente de validación, sin cierre general de AC/GEO.

# Bush Flight · bytehive lab

## Probar Binissalem en dev

Con Node y npm instalados, abre **START_LEIS.cmd** en Windows. Alternativa desde la raíz de una copia nueva de dev, ejecuta `npm ci` y luego `npm run dev -- --open "/?scenario=leis"`. No hace falta Python para jugar. Usa localhost o 127.0.0.1. Para volver al valle pulsa Esc y el enlace del menú o abre START_LOCAL.cmd.

Prototipo recreativo sobre v0.4.0 con relieve y ortofotos, sin hangares ni vegetación en volumen en LEIS. [Pruebas](docs/TEST_REPORT.md) y [créditos de IGN / SCNE](docs/ASSETS.md). Sin uso aeronáutico real.

**Versión 0.4.0 — Terrain & Visual Overhaul / LOCAL pre-alfa**

Simulador recreativo de vuelo ligero, no herramienta de formación real. La fuente de verdad es `docs/SPEC.md`, copia íntegra de la especificación maestra v1.0 de 01/01/2027. Esta versión no es el MVP aceptado ni una publicación PRE/PRO.

## 1. Requisitos y ejecución local

- Node.js 22.12+ recomendado; npm; navegador con WebGL 2 y GPU compatible.
- Internet durante la primera instalación de dependencias. El vuelo no necesita servicios externos.
- Descomprime el ZIP, abre la carpeta `flight-simulator` en tu editor y ejecuta:

```bash
npm install
npm test
npm run assets:fetch  # Opcional: nueve mapas CC0 de 1K, requiere Internet
npm run dev
```

Abre la URL que Vite imprima, normalmente `http://127.0.0.1:5173`. No abras `index.html` con doble clic: contiene módulos TypeScript que Vite debe procesar. En Windows, `START_LOCAL.cmd` instala las dependencias si faltan y abre Vite. El ZIP es completo; no requiere ninguna versión anterior.

**Estado de verificación:** las 26 pruebas del núcleo y de datos gráficos han sido ejecutadas con Node 22.16.0 y TypeScript 5.8.3 global. La instalación de npm, el build completo y el navegador no se pudieron verificar porque el entorno de creación no resolvía registry.npmjs.org (EAI_AGAIN). Las dependencias directas tienen versión exacta; `package-lock.json` todavía no existe. Tras el primer `npm install` correcto, conserva el lockfile en Git, usa `npm ci` para instalaciones posteriores y valida el build. No se entrega un `dist/` no comprobado.

## Novedades v0.4.0

- Materiales PBR originales de hierba, roca y tierra (color, normales y rugosidad), mezcla por pendiente/altitud y variación a múltiples escalas. Se conserva el valle y la malla física de 10 m. Un cache de altura evita consultas repetidas al construir el render.
- Vegetación: copas con ramas escalonadas, instancias agrupadas por sectores, LOD por distancia, hierba 3D alrededor de la pista. Los centros y envolventes de árboles siguen siendo los originales.
- Lago: ondas procedurales y reflejo planar dinámico en perfil alto; aproximación con normal map en bajo/medio. Iluminación y niebla revisadas.
- Aeródromo: pista con textura y marcas de rodadura, tejados a dos aguas, ventanas, puertas y manga de viento decorativa (viento físico cero). Colisiones de edificios todavía pendientes.
- Aeronave: proxy original rediseñado, fuselaje y ala perfilados, cristales con marcos, ruedas con bujes, alerones, timón, elevador y hélice con disco de desenfoque. No es un GLB real del PA-18. Cabina analógica pendiente.
- F3 o botón FPS: FPS, ms/frame, draw calls, triángulos, objetos de geometría/texturas, tamaño del buffer. Son contadores de Three.js y tiempo de fotograma observado, no medición de memoria GPU ni tiempo GPU puro.
- Calidad gráfica en el menú: Automático, Bajo, Medio y Alto. Automático parte de Medio, cambia sólo con medidas sostenidas e histéresis; preferencia persistente. El perfil alto activa reflejo de agua. En pantallas con DPR 1, Medio/Alto pueden compartir resolución. Antialiasing fijo en esta entrega; LOD de geometría del terreno y texturas de distintas resoluciones aún pendientes.
- Motor físico, alturas, obstáculos y audio v0.3.1 conservados. Viento acústico sigue desactivado; audio sintetizado aceptado provisionalmente por el usuario.

### Texturas fotográficas opcionales

El ZIP **incluye materiales procedurales originales**, no imágenes externas. Para dar el salto hacia texturas fotográficas, `npm run assets:fetch` descarga de forma explícita los nueve JPEG de 1K de Leafy Grass, Dirt y Rock Ground de Poly Haven (CC0), valida cabecera y presupuesto de tamaño y escribe un manifiesto local en `public/textures/terrain/`. El instalador no ejecuta código de terceros ni llama a una API durante el vuelo. Se intentó en el entorno de creación y falló por falta de red; la descarga de los nueve mapas y su decodificación no están verificadas. Si falla en tu equipo, arranca igualmente y se usarán los materiales incluidos. En pausa > Calidad gráfica se indica si los nueve mapas locales se cargaron correctamente. Si se ejecutó el instalador con Vite ya abierto, recarga la página. El build estático incluirá los mapas locales si se descargaron antes de compilar.

### Comprobación recomendada de gráficos

1. Inicia en la pista, activa F3 y comprueba la versión 0.4.0.
2. En pausa > Calidad gráfica elige **Alto** y continúa. Observa texturas, árboles, avión y agua; sobrevuela el lago. Compara con Medio/Bajo. La calidad Alto puede reducir FPS por el reflejo dinámico y sombras.
3. Anota FPS y resolución en tierra y sobre el lago; revisa la consola si hay pantalla negra o errores de shader. Prueba otra vez un aterrizaje en pista y césped y un choque con árbol.
4. Recarga para comprobar persistencia de calidad y repite reinicios. No se declaran validadas las funciones gráficas hasta comprobarlas en navegador.

## 2. Primer vuelo de prueba

1. Inicia el vuelo en la pista de 350 × 25 m. Potencia inicial cero.
2. F selecciona flaps 15°. Mantén `+` o `PageUp` hasta aumentar potencia. Deja que la aeronave acelere.
3. Pulsa S suavemente para levantar el morro; evita mantener el mando a fondo. W baja el morro. A/D alabean y Q/E actúan sobre el timón. El despegue depende de fuerzas, no de una tecla de salto.
4. Reduce potencia con `-` o `PageDown`, ajusta cabeceo, vuelve a la pista e intenta una aproximación suave. Espacio aplica freno al rodar.
5. C cambia entre seguimiento exterior y vista desde el piloto provisional. No existe aún una cabina modelada. Arrastra el ratón para mirar, rueda para zoom exterior.
6. Esc pausa. Reiniciar restablece la física en pista. El HUD permite ocultarse. La altitud se refiere al origen vertical del escenario, no a terreno (AGL).

El usuario confirmó despegue, pérdida y aterrizaje en v0.1.0; en v0.2.0 confirmó fluidez y mejoras de audio/ayuda, con viento excesivo y penetración al aterrizar. La v0.3.1 recibió feedback favorable del usuario (mejor comportamiento; sonido sintetizado aún artificial). No implica aceptación individual de todos los AC. Los mandos y parámetros son de juego, no instrucciones para volar aeronaves reales.

## 3. Build portable para Hostinger

```bash
npm run build
npm run preview
```

Cuando el build sea validado, `dist/` contendrá los ficheros estáticos. `vite.config.ts` establece `base: './'`. Para comprobar una subruta antes de PRE, copia `dist/` dentro de una carpeta `flight/` bajo un servidor estático, por ejemplo:

```bash
# Linux/macOS, desde flight-simulator
mkdir -p .preview/flight
cp -R dist/. .preview/flight/
python3 -m http.server 8080 --bind 127.0.0.1 --directory .preview
```

Abre `http://127.0.0.1:8080/flight/`. Comprueba recursos, consola, entrada y vuelo. No hay rutas de servidor, backend ni secretos en el cliente. Para Hostinger, subir únicamente el contenido de `dist/` mediante FTPS cifrado o mecanismo seguro equivalente al directorio web autorizado; usar HTTPS. No publicar PRO hasta aprobación. El procedimiento está preparado, **no ejecutado**.

## 4. Documentación y organización

- `docs/SPEC.md`: especificación maestra sin modificar.
- `docs/ARCHITECTURE.md`: módulos y responsabilidades.
- `docs/DECISIONS.md`: decisiones, incidencias y desviaciones temporales.
- `docs/ASSETS.md`: inventario y licencia de recursos.
- `docs/TEST_REPORT.md`: resultados reales y matriz AC01–AC17.
- `docs/BACKLOG.md`: pendientes del mismo roadmap.
- `tests/`: pruebas automáticas de física y terreno, independientes del render.

No se utilizan QGIS, Blender, motores físicos externos, backend ni MCP en el producto. El ZIP no contiene activos gráficos externos; el instalador opcional descarga sólo imágenes CC0 y registra su procedencia. No se han creado cuentas ni publicado sitios. El nombre Bush Flight continúa siendo provisional.

## Novedades v0.2.0
Motor, hélice, viento, rodadura, contacto y aviso de pérdida sintetizados mediante Web Audio API. El sonido se habilita mediante el gesto de inicio. Botones Mandos y Sonido en la barra superior; en pausa, desplegar Sonido y ayuda visual para ajustar volúmenes y transparencia. Preferencias locales persistentes. La física y el escenario no se han modificado. No sustituir cambios locales sin copia de seguridad. Ejecutar npm install, npm test, npm run dev; npm run build para comprobar el build antes de desplegar.

## Novedades v0.3.0
Viento acústico desactivado; motor, hélice, rodadura y aviso de pérdida conservados. Apoyo geométrico de las tres ruedas transformadas por orientación, con postura de cola baja y asentamiento progresivo. El modelo visual comparte medidas de ruedas con la física. No equivale todavía a suspensión independiente ni a dinámica completa de tren convencional. Primer detalle procedural de terreno y copas de árboles en dos capas; no es una actualización PBR ni un nuevo escenario. 16 pruebas del núcleo superadas; build completo bloqueado por dependencias ausentes en el entorno de creación. Validar visualmente, comparar FPS y repetir aterrizajes en pista y césped.

## v0.3.1
Rodadura diferenciada, audio de contacto registrado en física, freno estático en pendientes moderadas, colisiones de árboles con índice espacial. 21 pruebas del núcleo superadas; navegador y build integral pendientes. Viento desactivado.

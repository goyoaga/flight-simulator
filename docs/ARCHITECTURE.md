# Arquitectura · v0.1.0

La arquitectura sigue la especificación maestra. Un único proyecto, módulos ES, TypeScript, Three.js y Vite. El núcleo físico no depende de Three.js ni del DOM.

```text
InputManager ── Controls ──→ GameEngine / FixedClock
                                  │ 120 Hz
                                  ▼
TerrainProvider ←────────── FlightPhysics ← aircraft.json validado
       │                          │ FlightState (SI)
       │                          ├── Aircraft (pose visual interpolada)
       └── Scenery                ├── FlightCamera (exterior / piloto)
                                  └── HUD (kt, ft, ft/min, RPM)
```

| Módulo | Responsabilidad actual |
|---|---|
| `src/core/clock.ts` | Acumulador de paso fijo 1/120 s; delta máximo 0,1 s; 12 subpasos. |
| `src/core/engine.ts` | Escena, iluminación, único bucle, entrada, pausa/reinicio, interpolación y render. |
| `src/world/terrain.ts` | Heightfield determinista, superficie, normal, límites, lago y pista; interpolación triangular a 10 m. |
| `src/world/scenery.ts` | Mallas de terreno por sectores, color por altura/pendiente, agua simple, instancias de vegetación y construcciones. |
| `src/physics/math.ts` | Vectores y cuaterniones. |
| `src/physics/flight.ts` | Fuerzas, integración semiimplícita, contacto simplificado y telemetría. |
| `src/physics/config.ts` / `aircraft.json` | Parámetros de juego y validación de configuración. |
| `src/aircraft/proxy.ts` | Modelo procedural temporal y animaciones de hélice/flaps. |
| `src/input/input.ts` | Teclado, potencia gradual, limpieza al perder foco. |
| `src/camera/follow.ts` | Seguimiento con amortiguación, órbita/zoom, vista piloto, ajuste altura de cámara. |
| `src/ui/hud.ts` | Conversiones SI a unidades aeronáuticas y avisos. |
| `src/main.ts` | Arranque y acciones DOM. |

## Convenciones

Mundo en metros, Y arriba. Aeronave local: +X derecha, +Y arriba, -Z morro. Cuaternión `[x,y,z,w]`. El reloj físico es independiente del frame rate. La posición y orientación se interpolan para render; HUD usa el estado actual. No hay dependencia de geografía, red o servidor durante el vuelo.

## Límites deliberados de esta entrega

La colisión es un punto de contacto equivalente con despeje configurable, no tres ruedas independientes. Falta suspensión, tratamiento fino de pendientes, frenado por rueda y validación de geometría visual. Los coeficientes aerodinámicos se han estimado para juego y requieren calibración. Configuración de escenario aún en TypeScript. El ciclo de reinicio reutiliza el mismo escenario; falta una interfaz `dispose()` para transición completa a inicio y gestión de recursos/listeners. No se declara cumplido ese requisito. Los módulos de audio y ambiente avanzado quedan en sus etapas originales. La incorporación futura de GLB no alterará el contrato de FlightState ni TerrainProvider.

## v0.3.0
`physics/gear.ts` centraliza centros/radios/anchos de ruedas, postura de reposo y consulta de apoyo a partir de la orientación y TerrainProvider. `physics/flight.ts` aplica el límite geométrico al integrar; `aircraft/proxy.ts` consume las mismas dimensiones. Es un apoyo simplificado, no un solver de suspensión independiente. El render sigue sin determinar la física.

## v0.3.1
trees.ts comparte generación determinista entre renderer e índice espacial de obstáculos; FlightState expone superficie y contador de contactos al audio. Contacto de ruedas sigue siendo un modelo simplificado, no suspensión individual.

## v0.4.0 — Representación desacoplada

| Módulo nuevo/actualizado | Responsabilidad |
|---|---|
| `world/renderGrid.ts` | Cache temporal de muestras de altura a 10 m con normales compartidas entre sectores; probado contra el proveedor original. |
| `environment/terrainData.ts` | Datos de textura y variación macro deterministas sin dependencia del renderer. |
| `environment/terrainMaterials.ts` | MeshStandardMaterial, mezcla por pendiente/altura, normales y rugosidad; material separado para pista; sustitución opcional por nueve mapas locales. |
| `environment/treesVisual.ts` | Instancias agrupadas por celdas de 500 m, LOD cerca/lejos con histéresis y posiciones compartidas con colisiones. |
| `environment/vegetation.ts` | Copas de ramas escalonadas y hierba de proximidad sin colisión. |
| `environment/water.ts` | Plano de agua animado y Water de Three.js (512 × 512 en Alto). |
| `core/graphics.ts` | Perfiles de calidad, selección automática con ventanas de rendimiento y espera tras descenso. |
| `ui/performance.ts` | Medición de tiempo entre frames y lectura de contadores del renderer. |
| `aircraft/proxy.ts` | Geometría visual nueva, superficies móviles, tren con bujes y hélice con desenfoque; consume FlightState y gear. |
| `scripts/fetch-terrain.mjs` | Instalador opcional de archivos de textura CC0 a public; sin dependencia en producción. |

No cambia el contrato de FlightState ni de TerrainProvider. Los perfiles no alteran la física. Los datos de render no intervienen en el paso de 120 Hz. El reflejo planar es exclusivamente gráfico; el agua física conserva su cota. No hay geografía real, QGIS, Blender, motor externo, registro ni backend. La malla de terreno conserva la resolución física (sólo detalle de material dependiente de distancia); LOD geométrico y suspensión independiente siguen pendientes.

## Integración LEIS propuesta

Auditoría 2027-01-01, diseño pendiente de G1. El intercambio directo de clases sería insuficiente.

- src/core/engine.ts crea ProceduralTerrainProvider y TreeCollisions. Inyectar una fábrica de escenario que entregue proveedor, índice común de obstáculos y constructor visual con ciclo de carga y liberación. Conservar configuración procedural por defecto para regresiones, reloj a 120 Hz, estado único SI y render interpolado. Mantener preferencias, ayuda y silencio de viento.
- src/world/terrain.ts exige consultas síncronas height, normal, surface, bounds escalar, runway sin orientación y lakeLevel numérico. Conservar interfaz base, añadir metadatos de escenario tipados con extensión, agua opcional, umbrales, eje, perfil, origen y disponibilidad. En LEIS sin lago no generar agua ni clasificar por cota global. Resolver compatibilidad de lakeLevel explícitamente en adaptador. No introducir promesas dentro del paso físico.
- src/physics/flight.ts inicia en Z positivo a 18 m del extremo y solo aplica cabeceo. Proponer pose inicial por escenario desde eje medido, con prueba de identidad para el valle. src/physics/gear.ts suma 4 cm en pista como scenery.ts. Definir una sola elevación de contacto compartida, sin duplicar esa capa. Probar ruedas, alas y fricción sin cambiar coeficientes. Clasificar pista en coordenadas longitudinal y transversal.
- src/world/scenery.ts depende del tipo procedural, crea 36 sectores fijos, lago y pista plana. renderGrid.ts presupone 10 m y halo. trees.ts usa ±2950 m y exclusiones alineadas a ejes. Separar renderer geográfico y generación de obstáculos por huellas, compartir instancias y colisiones incluso al reducir LOD. HUD usa umbral fijo 2800 m, rumbo de cuadrícula y altura Y. Derivar aviso de límites, declarar norte y reconstruir H para altitud. Revisar cámara far 11000 m y niebla antes de juzgar Tramuntana.
- Offline con Python y GDAL/PROJ de versiones fijadas tras G1. gdalinfo -json y ogrinfo, hashes, CRS y NoData, gdalwarp a extensión y rejilla común EPSG:25831, bilineal para cotas continuas válidas y vecino próximo para clases. Documentar centro de píxel frente a nodo, transformación vertical y convergencia de cuadrícula. X=E−E0, Z=N0−N, Y=H−H0. Mantener dobles en conversión y Float32 local en GPU. A 10 km el escalón Float32 ronda 1 mm, independiente del error del MDT.
- Ensayar sectores de 500 m, halo de una muestra y aristas idénticas. Cuantizar con escala y offset comunes, rechazar saturación o huecos. Una diagonal canónica por celda para física y visual cercano, normales con halo. Alejar detalle por error proyectado con histéresis y cosido de bordes. LOD visual nunca alimenta colisión. Validar manifiesto, hashes, bytes y rutas relativas. Precargar núcleo, priorizar dirección de avance y desalojar sectores lejanos sin expulsar posiciones de apoyo, obstáculos ni margen de cámara.
- Si falta cobertura crítica, impedir iniciar o pausar antes de consultar terreno ausente. Permitir reintentar o volver explícitamente al valle. Nunca rellenar con cero. Probar interrupción de descarga, límites, cambios de perfil, subruta y coincidencia de estado a 30/60 FPS. Sin servicios GIS en vuelo.

## Prototipo de relieve · 5c81058

El parámetro ?scenario=leis en main.ts carga manifest y cuatro archivos relativos antes de crear GameEngine. Web Crypto verifica SHA-256 en localhost o HTTPS. Si faltan recursos quedan reintento y valle explícito. Reabrir otro escenario recarga la página y evita acumular bucles. La cámara permite mirar el relieve lejano. El HUD avisa a 9 km por eje y el motor pausa a 9,9 km, con margen para cámara y ruedas.

GeographicTerrainProvider usa dos matrices residentes en Float64, triángulos con diagonal NE–SO y normales a ±2 m. 16 sectores de 500 m a 2 m y 396 de 1 km a 40 m. Coincidencia de borde calculada sobre el tramo grueso. Se mezclan las ortofotos en los últimos 70 m del núcleo. La pose inicial usa el eje medido y el cabeceo original. El espesor extra de pista es cero en LEIS, 4 cm en el valle. Ningún cambio de fuerzas, controles, reloj, mezcla ni FlightState. No hay lago ni obstáculos generados en LEIS.

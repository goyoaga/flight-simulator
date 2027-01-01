# Backlog · roadmap vigente

La numeración es la del documento maestro. No son proyectos separados. Mantener el núcleo probado y no ampliar el alcance sin aprobación.

| Etapa | Estado al entregar 0.1.0 | Siguiente trabajo |
|---|---|---|
| 0 | Iniciada, bloqueo de instalación | Resolver npm, generar lockfile, auditar dependencias, build y prueba WebGL2; conservar commit inicial. |
| 1 | Escenario implementado provisional | Verificar capturas, proporciones, aproximaciones y coherencia de malla; materiales PBR detallados, reflejos, caminos y LOD; ajustar calidad visual antes de añadir más funciones. |
| 2 | Proxy y cámaras programados | Verificar GLB y licencia; escala, pivotes, animaciones de superficies/ruedas/hélice; cabina sencilla; probar cámaras. |
| 3 | Núcleo probado parcialmente | Calibrar respuesta, curvas CL/CD y flaps, viento, pérdida/recuperación y maniobras; prueba pilotada. |
| 4 | Despegue/contacto/agua/reset físico probados parcialmente | Tres contactos, suspensión y fricción por superficies; aterrizaje completo desde despegue; probar impacto, pausa, rebote y diez reinicios de UI. |
| 5 | HUD inicial programado | Instrumentos analógicos funcionales, audio RPM/viento/rodadura, mezcla y pausa, partículas de polvo. |
| 6 | Inicio, pausa, reinicio y fullscreen programados | Carga real, mapa, volver al inicio y ciclo de recursos, configuración persistente, joystick multitáctil, timón, orientación horizontal y zonas seguras. |
| 7 | Pendiente | Perfiles gráficos, selección automática con histéresis, pruebas de FPS/peso, build estático y subruta; completar inventario y entrega PRE. |
| 8 | Pendiente de validación del usuario | No promover PRO sin autorización expresa. |

## Puerta de la siguiente iteración

1. Ejecutar `npm install`, conservar lockfile y hacer `npm run build` en un entorno con red.
2. Servir en navegador con WebGL 2; corregir errores de consola.
3. Capturar vista exterior en pista, vista en vuelo y piloto. Medir resolución, GPU, navegador y frame time.
4. Probar carrera de despegue, ascenso, giro, aproximación, contacto y frenado de principio a fin.
5. Ajustar materiales y sensación de vuelo antes de aceptar las etapas iniciales. Sin sustituir requisitos aprobados.

## Actualización v0.2.0
Audio y ayuda de mandos implementados, pendientes de prueba real. Próxima iteración: contactos independientes de tres ruedas y calibración de suspensión; mantener el valle original y estudiar calidad gráfica en paralelo. Pendientes audio por superficie, ambiente natural, cabina, táctil y perfiles completos.

## Actualización v0.3.0
Apoyo geométrico de tres ruedas y asentamiento de cola implementados y probados en núcleo; pendiente suspensión con fuerzas independientes y transferencia de peso. Viento acústico desactivado por feedback. Detalle gráfico procedural inicial; pendientes PBR, vegetación de calidad con LOD, agua, GLB autorizado, prueba de navegador y rendimiento. Mantener el roadmap maestro.

## v0.3.1
Validar audibilidad real, aterrizajes en pendientes irregulares y colisión de alas. Pendientes: suspensión individual, colisiones de edificios, gráficos PBR y modelo GLB. No se han alterado las metas del MVP.

## Actualización v0.4.0

Entregado como implementación inicial para validación: materiales PBR procedurales y mezcla, texturas fotográficas opcionales, cache de altura, LOD de vegetación y hierba de proximidad, Water en perfil alto, detalles rurales, proxy de aeronave con superficies móviles, perfiles de calidad y monitor FPS.

Pendientes de la misma especificación maestra:
- P0: validar build y ejecución WebGL real; detectar errores de shader, comprobar opción Alto/Medio/Bajo/Auto, persistencia, sombras, reflejo, costuras y pérdida de rendimiento. Verificar que el instalador obtiene los nueve JPEG y que el modo estático y la subruta funcionan.
- P1: modelo GLB de aeronave verificado y autorizado; vegetación natural de activos reales, LOD geométrico de terreno sin costuras, materiales/orillas avanzados, caminos y colisiones con edificios, mapa, límites y aviso de retorno, cabina analógica, controles táctiles, partículas, suspensión independiente y optimización por perfiles. No se eliminan requisitos.
- P2: grabaciones reales con licencias adecuadas (audio sintetizado aprobado provisionalmente), más escenarios y geografía real sólo tras MVP y autorización de alcance.

## 2027-01-01 · Tras G0

- P0 · Propietario y desarrollo. Resolver [G1](AUDIT_LEIS.md) antes de incorporar datos. Verificar por hoja CNIG cobertura, licencia individual, vigencia, datum, NoData, tamaño y resolución. GDAL no disponible en PATH. Acordar tolerancias, umbrales, eje y silueta lejana.
- P0 · Desarrollo tras G1. Ensayo MDT 2 × 2 km, pose y colisión comunes, continuidad de bordes y fallos de carga. Repetir regresiones, medir trayecto sostenido con p95 y memoria, completar circuito, contacto, escucha y pérdidas de foco.
- P1 · Revisar favicon 404, coste de Alto, aviso de chunk y licencias transitivas. Mantener pendientes de v0.4.0, incluidos móvil, cabina, accesos, edificios y validación de pilotos. [Resultados locales](TEST_REPORT.md#g0-local).

## 2027-01-01 · G1 aprobada, G2 en evaluación

- Contrastar cotas, marcas y perfil con referencias independientes y probar circuito completo. Medir transición de borde y pausa de límite en vuelo. No cerrar G2 solo con pruebas de consistencia interna.
- G3: resolver pérdida de nitidez fuera del núcleo con sectores bajo demanda, LOD y medición prolongada de VRAM y p95. G4–5: detalle de pista, hangares, muros y vegetación 3D con colisiones. Mantener el resto de pendientes.
